import 'dotenv/config'

import Fastify from 'fastify'
import websocket from '@fastify/websocket'
import cors from '@fastify/cors'
import fastifyStatic from '@fastify/static'
import z from 'zod'
import { createRealMincoLight } from './light.js'
import { createRealMiLamp, type MiLamp, type MiLampColor } from './mi.js'
import { MiLampTimeoutError, MiLampConnectionError } from './mi-timeout.js'
import { PollingCoordinator } from './polling-coordinator.js'
import { WebSocketManager } from './websocket-manager.js'
import { join } from 'node:path'

const unitTimeMs = 1000
const restTimeMs = unitTimeMs

const setStatusSchema = z.object({
    status: z.boolean(),
})

const patternSchema = z.object({
    firstValue: z.boolean(),
    pattern: z.array(z.number()).min(1),
})

const morseSchema = z.object({
    morse: z.string().regex(/^[.-]+$/),
})

// Mi Lamp schemas
const miLampColorSchema = z.union([
    z.object({
        mode: z.literal('color'),
        rgb: z.number().int().min(0).max(0xffffff),
        smoothMs: z.number().int().min(0).optional().default(0),
    }),
    z.object({
        mode: z.literal('temperature'),
        kelvin: z.number().int().min(1700).max(6500),
        smoothMs: z.number().int().min(0).optional().default(0),
    }),
])

const miLampBrightnessSchema = z.object({
    brightness: z.number().int().min(0).max(100),
    smoothMs: z.number().int().min(0).optional().default(0),
})

const miLampPowerSchema = z.object({
    power: z.boolean(),
    smoothMs: z.number().int().min(0).optional().default(0),
})

const fastify = Fastify({
    logger: true,
})

await fastify.register(fastifyStatic, {
    root: join(process.cwd(), 'public'),
    prefix: '/',
})

await fastify.register(cors, {
    origin: '*',
})
await fastify.register(websocket)

const light = createRealMincoLight(process.env.LIGHT_BASE_URL!, process.env.LIGHT_TOKEN!, process.env.LIGHT_ID!)
const miLamp = await createRealMiLamp(process.env.COLORLIGHT1_IP!, process.env.COLORLIGHT1_TOKEN!)

// Initialize real-time polling and WebSocket system
const pollingCoordinator = new PollingCoordinator()
await pollingCoordinator.initialize(light, miLamp)

const webSocketManager = new WebSocketManager(fastify, pollingCoordinator.getEventEmitter())
await webSocketManager.initialize()

// Start polling system
await pollingCoordinator.start()

// Graceful shutdown handling
process.on('SIGINT', async () => {
    console.log('Received SIGINT, shutting down gracefully...')
    await pollingCoordinator.stop()
    await webSocketManager.shutdown()
    process.exit(0)
})

process.on('SIGTERM', async () => {
    console.log('Received SIGTERM, shutting down gracefully...')
    await pollingCoordinator.stop()
    await webSocketManager.shutdown()
    process.exit(0)
})

let morseUsing = false
fastify.post('/status', async (request, reply) => {
    console.log(request.body)
    const result = setStatusSchema.safeParse(request.body)

    if (!result.success) {
        return reply.status(400).send({
            error: 'Invalid request body',
        })
    }

    const { status } = result.data

    try {
        await light.setStatus(status)
        return reply.send({
            success: true,
        })
    } catch (error) {
        request.log.error(error)
        return reply.status(500).send({
            error: 'Failed to set light status',
        })
    }
})

fastify.get('/status', async (request, reply) => {
    try {
        const status = await light.status()
        return reply.send({
            status,
        })
    } catch (error) {
        request.log.error(error)
        return reply.status(500).send({
            error: 'Failed to get light status',
        })
    }
})

fastify.post('/pattern', async (request, reply) => {
    const result = patternSchema.safeParse(request.body)

    if (!result.success) {
        return reply.status(400).send({
            error: 'Invalid request body',
        })
    }

    if (morseUsing) {
        return reply.status(400).send({
            error: 'Morse code is already in use',
        })
    }

    morseUsing = true

    const { firstValue, pattern } = result.data

    try {
        reply.send({
            success: true,
        })

        // Notify polling system that pattern operation started
        pollingCoordinator.notifyPatternOperation('start')

        await playPattern(firstValue, pattern)
        morseUsing = false
        
        // Notify polling system that pattern operation completed
        pollingCoordinator.notifyPatternOperation('complete')
    } catch (error) {
        request.log.error(error)
        morseUsing = false
        
        // Notify polling system that pattern operation failed
        pollingCoordinator.notifyPatternOperation('failed')
        
        return reply.status(500).send({
            error: 'Failed to play pattern',
        })
    }
})

fastify.post('/morse', async (request, reply) => {
    const result = morseSchema.safeParse(request.body)

    if (!result.success) {
        return reply.status(400).send({
            error: 'Invalid request body',
        })
    }

    if (morseUsing) {
        return reply.status(400).send({
            error: 'Morse code is already in use',
        })
    }

    morseUsing = true

    const { morse } = result.data
    const pattern = generatePatternFromMorse(morse)

    try {
        reply.send({
            success: true,
        })

        // Notify polling system that morse operation started
        pollingCoordinator.notifyMorseOperation('start')

        await playPattern(true, pattern)
        morseUsing = false
        
        // Notify polling system that morse operation completed
        pollingCoordinator.notifyMorseOperation('complete')
    } catch (error) {
        request.log.error(error)
        morseUsing = false
        
        // Notify polling system that morse operation failed
        pollingCoordinator.notifyMorseOperation('failed')
        
        return reply.status(500).send({
            error: 'Failed to play morse code',
        })
    }
})

async function playPattern(firstValue: boolean, pattern: number[]) {
    for (const duration of pattern) {
        await light.setStatus(firstValue)
        await new Promise((resolve) => setTimeout(resolve, duration))
        firstValue = !firstValue
    }
}

function generatePatternFromMorse(morse: string): number[] {
    const pattern: number[] = []
    for (const char of morse) {
        if (char === '.') {
            pattern.push(unitTimeMs)
        } else if (char === '-') {
            pattern.push(unitTimeMs * 3)
        }
        pattern.push(restTimeMs)
    }
    return pattern
}

// Mi Lamp endpoints
fastify.post('/mi-lamp/color', async (request, reply) => {
    const result = miLampColorSchema.safeParse(request.body)

    if (!result.success) {
        return reply.status(400).send({
            error: 'Invalid request body',
        })
    }

    const { smoothMs, ...color } = result.data

    try {
        await miLamp.setColor(color as MiLampColor, smoothMs)
        return reply.send({
            success: true,
        })
    } catch (error) {
        request.log.error(error)
        
        // Handle timeout and connection errors specifically
        if (error instanceof MiLampTimeoutError) {
            return reply.status(408).send({
                error: 'Mi Lamp operation timed out. Please try again.',
            })
        } else if (error instanceof MiLampConnectionError) {
            return reply.status(503).send({
                error: 'Mi Lamp connection failed. Check device connectivity.',
            })
        } else {
            return reply.status(500).send({
                error: 'Failed to set Mi Lamp color',
            })
        }
    }
})

fastify.get('/mi-lamp/color', async (request, reply) => {
    try {
        const color = await miLamp.color()
        return reply.send({
            color,
        })
    } catch (error) {
        request.log.error(error)
        return reply.status(500).send({
            error: 'Failed to get Mi Lamp color',
        })
    }
})

fastify.post('/mi-lamp/brightness', async (request, reply) => {
    const result = miLampBrightnessSchema.safeParse(request.body)

    if (!result.success) {
        return reply.status(400).send({
            error: 'Invalid request body',
        })
    }

    const { brightness, smoothMs } = result.data

    console.log(brightness, smoothMs)

    try {
        await miLamp.setBrightness(brightness, smoothMs)
        return reply.send({
            success: true,
        })
    } catch (error) {
        request.log.error(error)
        return reply.status(500).send({
            error: 'Failed to set Mi Lamp brightness',
        })
    }
})

fastify.get('/mi-lamp/brightness', async (request, reply) => {
    try {
        const brightness = await miLamp.brightness()
        return reply.send({
            brightness,
        })
    } catch (error) {
        request.log.error(error)
        return reply.status(500).send({
            error: 'Failed to get Mi Lamp brightness',
        })
    }
})

fastify.post('/mi-lamp/power', async (request, reply) => {
    const result = miLampPowerSchema.safeParse(request.body)

    if (!result.success) {
        return reply.status(400).send({
            error: 'Invalid request body',
        })
    }

    const { power, smoothMs } = result.data

    try {
        await miLamp.setPower(power, smoothMs)
        return reply.send({
            success: true,
        })
    } catch (error) {
        request.log.error(error)
        return reply.status(500).send({
            error: 'Failed to set Mi Lamp power',
        })
    }
})

fastify.get('/mi-lamp/power', async (request, reply) => {
    try {
        const power = await miLamp.power()
        return reply.send({
            power,
        })
    } catch (error) {
        request.log.error(error)
        return reply.status(500).send({
            error: 'Failed to get Mi Lamp power',
        })
    }
})

fastify.get('/mi-lamp/status', async (request, reply) => {
    try {
        const [power, brightness, color] = await Promise.all([
            miLamp.power(),
            miLamp.brightness(),
            miLamp.color(),
        ])
        return reply.send({
            power,
            brightness,
            color,
        })
    } catch (error) {
        request.log.error(error)
        return reply.status(500).send({
            error: 'Failed to get Mi Lamp status',
        })
    }
})

// Unified lights status
fastify.get('/lights/status', async (request, reply) => {
    try {
        const [mincoStatus, miLampPower, miLampBrightness, miLampColor] = await Promise.all([
            light.status(),
            miLamp.power(),
            miLamp.brightness(),
            miLamp.color(),
        ])
        return reply.send({
            minco: mincoStatus,
            milamp: {
                power: miLampPower,
                brightness: miLampBrightness,
                color: miLampColor,
            },
        })
    } catch (error) {
        request.log.error(error)
        return reply.status(500).send({
            error: 'Failed to get lights status',
        })
    }
})

// Real-time system status and metrics
fastify.get('/system/status', async (request, reply) => {
    try {
        const pollingStatus = pollingCoordinator.getPollingStatus()
        const healthStatus = pollingCoordinator.getHealthStatus()
        const metrics = pollingCoordinator.getMetrics()
        const websocketStatus = webSocketManager.getConnectionState()

        return reply.send({
            polling: {
                running: pollingCoordinator.running,
                devices: pollingStatus,
                health: healthStatus,
                metrics: metrics
            },
            websocket: websocketStatus,
            timestamp: Date.now()
        })
    } catch (error) {
        request.log.error(error)
        return reply.status(500).send({
            error: 'Failed to get system status',
        })
    }
})

fastify.listen({ port: parseInt(process.env.PORT ?? '3000'), host: '0.0.0.0' }, (err, address) => {
    if (err) {
        fastify.log.error(err)
        process.exit(1)
    }
    fastify.log.info(`Server listening at ${address}`)
})
