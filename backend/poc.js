import 'dotenv/config'

import * as miio from 'miio-api'

async function main() {
    const device = await miio.device({
        address: process.env.COLORLIGHT1_IP,
        token: process.env.COLORLIGHT1_TOKEN
    })

    console.log('Device found:', device)

    const [decimalColor] = await device.call('get_prop', ['rgb']);
}

main()
