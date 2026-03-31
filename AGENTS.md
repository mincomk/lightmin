# Lightmin - Smart Lighting Control System

## Project Overview

**Lightmin** is a sophisticated full-stack web application designed to provide unified control over multiple types of smart lighting systems. The project serves as a centralized dashboard for managing two distinct lighting technologies:

- **Minco Light**: A basic on/off smart light with pattern control and morse code functionality
- **Mi Lamp**: A full-featured RGB smart bulb with comprehensive color, brightness, and temperature control

The system provides a modern, responsive web interface with real-time status updates, smooth animations, and robust error handling for reliable IoT device control.

## Architecture

### System Overview

```
┌─────────────────┐    HTTP/REST API    ┌──────────────────┐
│   Frontend      │ ◄─────────────────► │    Backend       │
│   (React SPA)   │                     │   (Node.js API)  │
└─────────────────┘                     └──────────────────┘
                                               │
                                               ▼
                                    ┌──────────────────┐
                                    │   Smart Lights   │
                                    │ • Minco Light    │
                                    │ • Mi Lamp (WiFi) │
                                    └──────────────────┘
```

### Core Components

The project is built with a clean separation between frontend and backend, utilizing modern web technologies and following best practices for IoT device control.

**Backend Architecture:**
- **API Server** (`backend/src/index.ts`): Fastify-based REST API with comprehensive endpoints
- **Device Controllers**:
  - `backend/src/light.ts`: HTTP-based interface for Minco light control
  - `backend/src/mi.ts`: miio protocol interface for Mi Lamp communication
  - `backend/src/mi-timeout.ts`: Sophisticated timeout and retry system for reliable device communication
- **Testing Infrastructure**: `backend/src/bist.ts` (Built-In Self Test) for hardware validation

**Frontend Architecture:**
- **Dashboard Layout** (`frontend/src/components/layout/Dashboard.tsx`): Responsive container with theme support
- **Device Controls**:
  - `frontend/src/components/lights/MincoLight.tsx`: Simple on/off control interface
  - `frontend/src/components/lights/MiLamp.tsx`: Advanced color, brightness, and temperature controls
- **UI Components**: Custom color picker, sliders, toggles, and theme management system
- **Service Layer**: Type-safe API communication with comprehensive error handling

**ESP32 Firmware Architecture (onoff-firmware):**
- **Main Application** (`onoff-firmware/src/bin/main.rs`): Embassy executor with concurrent task spawning
- **Wi-Fi Stack** (`onoff-firmware/src/wifi.rs`): Wi-Fi initialization with 10 socket resources for concurrent connections
- **HTTP Server** (`onoff-firmware/src/http.rs`): Concurrent HTTP server with semaphore-controlled connection pooling
  - Connection limiting: Up to 8 concurrent HTTP connections via `GreedySemaphore`
  - Task-per-connection architecture with independent lifetimes and timeouts
  - Configured timeouts: 5-10 seconds for read/write operations
- **Relay Control** (`onoff-firmware/src/relay.rs`): Signal-based relay state management with atomic operations

## Technology Stack

### Backend Technologies
- **Runtime**: Node.js with TypeScript for type safety and modern JavaScript features
- **Framework**: Fastify for high-performance HTTP server with plugin ecosystem
- **Device Communication**: 
  - HTTP REST for Minco light integration
  - miio protocol for Mi Lamp control via `miio-api` package
- **Validation**: Zod for runtime type checking and schema validation
- **Middleware**: CORS support, static file serving, WebSocket capabilities

### Frontend Technologies
- **Framework**: React 19 with TypeScript for modern component development
- **Build System**: Vite with React Compiler for optimized build performance
- **Styling**: Tailwind CSS 4.x for utility-first styling with custom theme system
- **UI Components**: Custom component library with comprehensive color picker (`@uiw/react-color`)
- **State Management**: React hooks with custom API integration hooks
- **Development**: Hot module replacement and fast refresh for development experience

### Development Ecosystem
- **Package Manager**: pnpm for efficient dependency management
- **TypeScript**: Strict configuration with ES modules throughout
- **Code Quality**: ESLint with React-specific rules and TypeScript integration
- **Environment Management**: dotenv for configuration handling

## Project Structure

```
lightmin/
├── backend/                    # Node.js API server
│   ├── src/
│   │   ├── index.ts           # Main Fastify server with all endpoints
│   │   ├── light.ts           # Minco light HTTP interface
│   │   ├── mi.ts              # Mi Lamp miio protocol interface
│   │   ├── mi-timeout.ts      # Robust timeout/retry wrapper
│   │   └── bist.ts            # Built-in self test system
│   ├── dist/                  # Compiled TypeScript output
│   ├── public/                # Static frontend assets (served by backend)
│   ├── .env                   # Environment configuration
│   ├── package.json           # Backend dependencies and scripts
│   └── tsconfig.json          # TypeScript configuration
├── frontend/                   # React SPA application
│   ├── src/
│   │   ├── components/        # React component library
│   │   │   ├── layout/        # Dashboard container components
│   │   │   ├── lights/        # Device-specific control components
│   │   │   ├── controls/      # Reusable UI controls (sliders, pickers)
│   │   │   └── ui/            # Base UI component primitives
│   │   ├── hooks/             # Custom React hooks for API and state
│   │   ├── services/          # API communication and error handling
│   │   ├── types/             # TypeScript type definitions
│   │   ├── utils/             # Utility functions and constants
│   │   ├── main.tsx           # React application entry point
│   │   ├── App.tsx            # Root component with providers
│   │   └── index.css          # Global styles and Tailwind imports
│   ├── public/                # Static assets and favicon
│   ├── package.json           # Frontend dependencies and scripts
│   └── vite.config.ts         # Vite build configuration
├── onoff-firmware/             # ESP32 Embassy firmware (Minco Light)
│   ├── src/
│   │   ├── bin/
│   │   │   └── main.rs        # Main application entry point
│   │   ├── wifi.rs            # Wi-Fi initialization with 10 socket resources
│   │   ├── http.rs            # Concurrent HTTP server implementation
│   │   ├── relay.rs           # Relay control logic
│   │   └── lib.rs             # Library exports
│   ├── Cargo.toml             # Rust dependencies and build configuration
│   ├── build.rs               # Build script for ESP32 specific setup
│   └── target/                # Compiled firmware output
└── .gitignore                 # Git ignore patterns
```

## Key Features

### Smart Device Control

**Minco Light Management:**
- Simple on/off control with immediate feedback
- Pattern-based light control with custom timing sequences
- Morse code functionality that converts text to light patterns
- Status monitoring with connection state indicators

**Mi Lamp Advanced Control:**
- Full RGB color control with HSV color picker
- Brightness adjustment with smooth transitions
- Color temperature control (1700K-6500K warm to cool light)
- Power state management with status synchronization

### User Experience

**Responsive Design:**
- Mobile-first responsive layout that adapts to all screen sizes
- Touch-friendly controls optimized for tablet and mobile interaction
- Consistent spacing and typography across devices

**Theme System:**
- Complete dark/light theme support with system preference detection
- Smooth theme transitions with CSS-based animations
- Theme-aware color schemes for optimal visibility

**Real-time Feedback:**
- Immediate UI updates with optimistic state management
- Network status indicators and error recovery mechanisms
- Smooth animations and transitions for professional feel

### Robust Communication

**Error Handling:**
- Comprehensive error types with user-friendly messages
- Automatic retry mechanisms with exponential backoff
- Network timeout handling optimized for IoT device reliability
- Proper separation of timeout vs connection failure scenarios

**Performance Optimization:**
- Debounced API calls to prevent device overload
- Different timeout strategies for read vs write operations
- Rate limiting to protect device hardware
- Efficient state synchronization between UI and devices

## API Design

### Data Models

The API uses well-defined TypeScript interfaces for type safety and clear contracts:

```typescript
// Minco Light Control
interface MincoLightStatus { status: boolean }
interface MincoPatternRequest { firstValue: boolean; pattern: number[] }
interface MincoMorseRequest { morse: string }

// Mi Lamp Control
interface MiLampColorMode {
  mode: 'color' | 'temperature';
  rgb?: number;      // 0x000000 to 0xFFFFFF hex color
  kelvin?: number;   // 1700-6500K temperature range
}

interface MiLampStatus {
  power: boolean;
  brightness: number;  // 0-100 percentage
  color: MiLampColorMode;
}
```

### REST Endpoints

**Minco Light Endpoints:**
- `GET /status` - Get current light status
- `PUT /pattern` - Execute custom light pattern
- `PUT /morse` - Convert morse code to light pattern

**Mi Lamp Endpoints:**
- `GET /mi-lamp/status` - Get complete lamp state
- `PUT /mi-lamp/power` - Control power state
- `PUT /mi-lamp/brightness` - Adjust brightness level
- `PUT /mi-lamp/color` - Set color or temperature

**Unified Endpoints:**
- `GET /lights/status` - Get status of all connected devices

## Advanced Implementation Features

### Sophisticated Timeout Management

The system includes a robust timeout wrapper (`backend/src/mi-timeout.ts`) that implements:

- **Adaptive Timeouts**: Different timeout strategies for read operations (100ms, optimized for UI responsiveness) vs write operations (500ms, optimized for reliability)
- **Smart Retry Logic**: Automatic retry with exponential backoff, up to 3 attempts
- **Rate Limiting**: Prevents device overload by spacing requests appropriately
- **Error Classification**: Distinguishes between timeout errors and connection failures

### Advanced Frontend State Management

**Real-time Synchronization:**
- `useValueSync` custom hook for debounced API updates that balance responsiveness with efficiency
- Optimistic UI updates provide immediate feedback while syncing with backend
- Automatic conflict resolution when device state changes externally

**Animation System:**
- Smooth transitions with configurable duration for professional feel
- CSS-based animations that respect user motion preferences
- Coordinated state transitions across multiple UI elements

### Morse Code Implementation

The backend includes a complete morse code system:

```typescript
function generatePatternFromMorse(morse: string): number[] {
  const pattern: number[] = []
  for (const char of morse) {
    if (char === '.') pattern.push(unitTimeMs)      // Dot: 1 second
    else if (char === '-') pattern.push(unitTimeMs * 3)  // Dash: 3 seconds
    pattern.push(restTimeMs)  // Rest between symbols
  }
  return pattern
}
```

This allows users to input morse code text and see it played as light patterns on the Minco light system.

### Production-Ready Error Handling

The system implements comprehensive error handling throughout:

- **HTTP Status Codes**: Proper REST API status codes (200, 400, 404, 500) with meaningful error messages
- **Network Resilience**: Timeout handling optimized for unreliable IoT device networks
- **User Feedback**: Clear error messages with suggested recovery actions
- **Logging**: Structured error logging for debugging and monitoring

## Development Workflow

### Build Scripts and Development

**Backend Development:**
```json
{
  "build": "tsc",                    // Compile TypeScript to JavaScript
  "start": "node dist/index.js",     // Production server start
  "dev": "tsx watch src/index.ts"    // Development with hot reload
}
```

**Frontend Development:**
```json
{
  "dev": "vite",                     // Development server with HMR
  "build": "tsc -b && vite build",   // Type checking + optimized build
  "lint": "eslint .",                // Code quality checking
  "preview": "vite preview"          // Preview production build locally
}
```

### Modern Development Practices

**Performance Optimization:**
- React Compiler integration for automatic optimization
- Vite for fast build times and hot module replacement
- Tree shaking and code splitting for minimal bundle sizes

**Code Quality:**
- Strict TypeScript configuration with comprehensive type checking
- ESLint with React and TypeScript rules for consistent code style
- ES modules throughout for modern JavaScript practices

**Dependency Management:**
- pnpm for efficient package installation and management
- Lock files for reproducible builds across environments
- Careful dependency selection to minimize bundle size

## Configuration and Deployment

### Environment Configuration

The system uses environment variables for configuration:

```bash
# Backend Environment (.env)
MINCO_LIGHT_IP=192.168.1.100    # Minco light device IP
MI_LAMP_IP=192.168.1.101        # Mi Lamp device IP  
MI_LAMP_TOKEN=abc123def456       # Mi Lamp authentication token
PORT=3000                       # API server port
```

### Production Considerations

**Security:**
- Environment-based configuration to keep secrets out of code
- CORS configuration for secure cross-origin requests
- Input validation with Zod schemas to prevent injection attacks

**Reliability:**
- Comprehensive error handling and recovery mechanisms
- Health check endpoint for monitoring system status
- Built-in self-test system for validating device connectivity

**Performance:**
- Static file serving optimized for production
- Efficient API design with minimal data transfer
- Caching strategies for device status information

## Future Extensibility

The architecture is designed for easy extension:

**Device Support:**
- Plugin-based device interface allows adding new smart light types
- Standardized API patterns make integration straightforward
- Device-specific timeout and retry strategies can be customized

**Feature Enhancement:**
- Theme system supports easy addition of new color schemes
- Component library allows consistent UI expansion
- API versioning support for backward compatibility

**Integration Capabilities:**
- WebSocket support for real-time updates and notifications
- Standardized error handling makes third-party integration reliable
- RESTful API design enables mobile app or automation system integration

This comprehensive documentation provides a complete understanding of the Lightmin project, its architecture, implementation details, and development practices. The system demonstrates modern web development best practices while solving real-world IoT device control challenges.