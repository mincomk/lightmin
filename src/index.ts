import 'dotenv/config'

import Fastify from 'fastify'
import websocket from '@fastify/websocket'
import cors from '@fastify/cors'
import fastifyStatic from '@fastify/static'
import z from 'zod'
import { createRealMincoLight } from './light.js'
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

        await playPattern(firstValue, pattern)
        morseUsing = false
    } catch (error) {
        request.log.error(error)
        morseUsing = false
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

        await playPattern(true, pattern)
        morseUsing = false
    } catch (error) {
        request.log.error(error)
        morseUsing = false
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

fastify.listen({ port: parseInt(process.env.PORT ?? '3000'), host: '0.0.0.0' }, (err, address) => {
    if (err) {
        fastify.log.error(err)
        process.exit(1)
    }
    fastify.log.info(`Server listening at ${address}`)
})
