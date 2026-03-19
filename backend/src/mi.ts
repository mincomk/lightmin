import * as miio from "miio-api";
import { MiLampDeviceWrapper, createWrappedMiLamp } from "./mi-timeout.js";

export type MiLampColor = { mode: "temperature", kelvin: number } | { mode: "color", rgb: number }

export interface MiLamp {
    color: () => Promise<MiLampColor>
    brightness: () => Promise<number>
    power: () => Promise<boolean>

    setColor: (color: MiLampColor, smoothMs: number) => Promise<void>
    setBrightness: (brightness: number, smoothMs: number) => Promise<void>
    setPower: (power: boolean, smoothMs: number) => Promise<void>
}

export const createMockMiLamp = (): MiLamp => {
    let color = { mode: "color", rgb: 0xffffff } as MiLampColor
    let brightness = 0
    let power = false

    return {
        color: async () => color,
        brightness: async () => brightness,
        power: async () => power,

        setColor: async (newColor) => {
            color = newColor
        },
        setBrightness: async (newBrightness) => {
            brightness = newBrightness
        },
        setPower: async (newPower) => {
            power = newPower
        },
    }
}

export const createRealMiLamp = async (address: string, token: string): Promise<MiLamp> => {
    const deviceWrapper = await createWrappedMiLamp(address, token)

    return {
        color: async () => {
            const [mode, rgb, ct] = await deviceWrapper.read<[number, number, number]>(["color_mode", "rgb", "ct"])
            if (mode === 1) {
                return { mode: "color", rgb } as MiLampColor
            } else {
                return { mode: "temperature", kelvin: ct } as MiLampColor
            }
        },
        brightness: async () => {
            const [brightness] = await deviceWrapper.read<[number]>(["bright"])
            return brightness
        },
        power: async () => {
            const [power] = await deviceWrapper.read<[string]>(["power"])
            return power === "on"
        },

        setColor: async (color, smoothMs) => {
            if (color.mode === "color") {
                await deviceWrapper.write("set_rgb", [color.rgb, getSmoothMode(smoothMs), smoothMs])
            } else {
                await deviceWrapper.write("set_ct_abx", [color.kelvin, getSmoothMode(smoothMs), smoothMs])
            }
        },
        setBrightness: async (brightness, smoothMs) => {
            await deviceWrapper.write("set_bright", [brightness, getSmoothMode(smoothMs), smoothMs])
        },
        setPower: async (power, smoothMs) => {
            await deviceWrapper.write("set_power", [power ? "on" : "off", getSmoothMode(smoothMs), smoothMs])
        },
    }
}

export const testRealMiLamp = async (lamp: MiLamp) => {
    console.log("Testing Mi Lamp...")

    console.log("Turning on...")
    await lamp.setPower(true, 0)
    console.log("Power:", await lamp.power())

    await sleep(1000)

    console.log("Setting brightness to 50%...")
    await lamp.setBrightness(50, 500)
    console.log("Brightness:", await lamp.brightness())

    await sleep(1000)

    console.log("Setting color to red...")
    await lamp.setColor({ mode: "color", rgb: 0xff0000 }, 500)
    console.log("Color:", await lamp.color())

    await sleep(1000)

    console.log("Setting color temperature to 4000K...")
    await lamp.setColor({ mode: "temperature", kelvin: 4000 }, 500)
    console.log("Color:", await lamp.color())

    await sleep(1000)

    console.log("Turning off...")
    await lamp.setPower(false, 100)
    console.log("Power:", await lamp.power())
}

function sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function getSmoothMode(smoothMs: number): string {
    return smoothMs > 0 ? "smooth" : "sudden"
}
