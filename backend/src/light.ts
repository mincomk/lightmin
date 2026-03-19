export interface MincoLight {
    status: () => Promise<boolean>
    setStatus: (status: boolean) => Promise<void>
}

export const createMockMincoLight = (): MincoLight => {
    let status = false

    return {
        status: async () => status,
        setStatus: async (newStatus) => {
            status = newStatus
        },
    }
}

export const createRealMincoLight = (base_url: string, token: string, light_id: string): MincoLight => {
    const url = `${base_url}/api/${token}/lights/${light_id}`

    return {
        status: async () => {
            const response = await fetch(url)
            const data = await response.json()
            return data.state.on
        },
        setStatus: async (newStatus) => {
            await fetch(url + '/state', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ on: newStatus }),
            })
        }
    }
}
