// Built-in self-test

import 'dotenv/config'
import { createRealMiLamp, testRealMiLamp } from './mi.js'

const lamp = await createRealMiLamp(process.env.COLORLIGHT1_IP!, process.env.COLORLIGHT1_TOKEN!)
testRealMiLamp(lamp)
