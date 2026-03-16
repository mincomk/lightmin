import 'dotenv/config'

import Fastify from 'fastify'
import websocket from '@fastify/websocket'
import cors from '@fastify/cors'
import fastifyStatic from '@fastify/static'
import z from 'zod'
import { createRealMincoLight } from './light.js'
import { join } from 'node:path'

const setStatusSchema = z.object({
    status: z.boolean(),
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

await fastify.listen({ port: process.env.PORT ? parseInt(process.env.PORT) : 3000, host: '0.0.0.0' })

