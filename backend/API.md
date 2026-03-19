# Lightmin API Documentation

The Lightmin API provides control over two lighting systems: a basic on/off Minco light and a full-featured Mi Lamp with color and brightness controls.

## Base URL

```
http://localhost:10308
```

## Authentication

No authentication is currently required for any endpoints.

---

## Minco Light Endpoints

The Minco light system provides basic on/off control and morse code functionality.

### Get Light Status

```http
GET /status
```

**Response:**
```json
{
  "status": true
}
```

- `status` (boolean): Current light state (true = on, false = off)

### Set Light Status

```http
POST /status
```

**Request Body:**
```json
{
  "status": true
}
```

**Response:**
```json
{
  "success": true
}
```

**Parameters:**
- `status` (boolean, required): Desired light state

### Play Pattern

```http
POST /pattern
```

Plays a custom on/off pattern on the light.

**Request Body:**
```json
{
  "firstValue": true,
  "pattern": [1000, 500, 1000, 500]
}
```

**Response:**
```json
{
  "success": true
}
```

**Parameters:**
- `firstValue` (boolean, required): Initial light state for the pattern
- `pattern` (array of numbers, required): Array of durations in milliseconds

**Notes:**
- Pattern alternates between the initial value and its opposite
- Cannot be used while morse code is active

### Play Morse Code

```http
POST /morse
```

Converts morse code to light patterns and plays them.

**Request Body:**
```json
{
  "morse": "...---..."
}
```

**Response:**
```json
{
  "success": true
}
```

**Parameters:**
- `morse` (string, required): Morse code string using dots (.) and dashes (-)

**Pattern Rules:**
- Dot (`.`): 1000ms on
- Dash (`-`): 3000ms on
- Rest between symbols: 1000ms off

---

## Mi Lamp Endpoints

The Mi Lamp system provides full RGB color control, brightness adjustment, and color temperature settings.

### Get Mi Lamp Color

```http
GET /mi-lamp/color
```

**Response:**
```json
{
  "color": {
    "mode": "color",
    "rgb": 16711680
  }
}
```

OR

```json
{
  "color": {
    "mode": "temperature",
    "kelvin": 3000
  }
}
```

### Set Mi Lamp Color

```http
POST /mi-lamp/color
```

**RGB Color Mode:**
```json
{
  "mode": "color",
  "rgb": 16711680,
  "smoothMs": 500
}
```

**Color Temperature Mode:**
```json
{
  "mode": "temperature",
  "kelvin": 3000,
  "smoothMs": 500
}
```

**Response:**
```json
{
  "success": true
}
```

**Parameters:**
- `mode` (string, required): Either "color" or "temperature"
- `rgb` (number, required for color mode): RGB value as integer (0x000000 to 0xFFFFFF)
- `kelvin` (number, required for temperature mode): Color temperature (1700-6500K)
- `smoothMs` (number, optional): Transition duration in milliseconds (default: 0)

### Get Mi Lamp Brightness

```http
GET /mi-lamp/brightness
```

**Response:**
```json
{
  "brightness": 75
}
```

### Set Mi Lamp Brightness

```http
POST /mi-lamp/brightness
```

**Request Body:**
```json
{
  "brightness": 75,
  "smoothMs": 500
}
```

**Response:**
```json
{
  "success": true
}
```

**Parameters:**
- `brightness` (number, required): Brightness level (0-100)
- `smoothMs` (number, optional): Transition duration in milliseconds (default: 0)

### Get Mi Lamp Power Status

```http
GET /mi-lamp/power
```

**Response:**
```json
{
  "power": true
}
```

### Set Mi Lamp Power

```http
POST /mi-lamp/power
```

**Request Body:**
```json
{
  "power": true,
  "smoothMs": 1000
}
```

**Response:**
```json
{
  "success": true
}
```

**Parameters:**
- `power` (boolean, required): Power state (true = on, false = off)
- `smoothMs` (number, optional): Transition duration in milliseconds (default: 0)

### Get Complete Mi Lamp Status

```http
GET /mi-lamp/status
```

**Response:**
```json
{
  "power": true,
  "brightness": 75,
  "color": {
    "mode": "color",
    "rgb": 16711680
  }
}
```

---

## Unified Endpoints

### Get All Lights Status

```http
GET /lights/status
```

Returns status for both lighting systems.

**Response:**
```json
{
  "minco": true,
  "milamp": {
    "power": true,
    "brightness": 75,
    "color": {
      "mode": "color",
      "rgb": 16711680
    }
  }
}
```

---

## Error Responses

All endpoints may return error responses with the following format:

**4xx Client Errors:**
```json
{
  "error": "Invalid request body"
}
```

**5xx Server Errors:**
```json
{
  "error": "Failed to set light status"
}
```

**Mi Lamp Timeout Errors (408):**
```json
{
  "error": "Mi Lamp operation timed out - device may be unresponsive",
  "timeout": true
}
```

**Mi Lamp Connection Errors (503):**
```json
{
  "error": "Mi Lamp connection failed - device may be offline", 
  "connection": true
}
```

### Common Error Codes

- `400 Bad Request`: Invalid request body or parameters
- `408 Request Timeout`: Mi Lamp device timed out (100ms for reads, 500ms for writes)
- `500 Internal Server Error`: Hardware communication failure
- `503 Service Unavailable`: Mi Lamp device connection failed

### Timeout Behavior

The Mi Lamp API implements aggressive timeout and retry logic for responsive UI:

**Read Operations** (status polling):
- Timeout: 100ms
- Retries: 3 attempts  
- Delay: 50ms between retries
- Total max time: ~300ms

**Write Operations** (user commands):
- Timeout: 500ms
- Retries: 3 attempts
- Delay: 50ms between retries  
- Total max time: ~1600ms

If operations consistently timeout, check:
1. Device IP address and network connectivity
2. Device power status
3. Network latency to the device

---

## Color Format Examples

### RGB Values

| Color | Hex | Decimal |
|-------|-----|---------|
| Red | #FF0000 | 16711680 |
| Green | #00FF00 | 65280 |
| Blue | #0000FF | 255 |
| White | #FFFFFF | 16777215 |
| Black | #000000 | 0 |

### Color Temperature Values

| Temperature | Description |
|-------------|-------------|
| 1700K | Candle light |
| 2700K | Warm white |
| 3000K | Soft white |
| 4000K | Cool white |
| 5000K | Daylight |
| 6500K | Cool daylight |

---

## Frontend Interface

The web interface is available at the base URL and provides:

- **일반 조명 (General Light)**: Minco light controls and morse code input
- **컬러 조명 (Color Light)**: Mi Lamp controls with HSV color wheel, brightness slider, and temperature controls

## Environment Variables

The following environment variables must be configured:

```env
PORT=10308
LIGHT_BASE_URL=http://110.13.196.64:1567
LIGHT_TOKEN=your_minco_token
LIGHT_ID=2
COLORLIGHT1_IP=192.168.1.164
COLORLIGHT1_TOKEN=your_milamp_token
```