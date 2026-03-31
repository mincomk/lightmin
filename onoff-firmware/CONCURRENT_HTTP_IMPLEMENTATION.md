# Concurrent HTTP Server Implementation

## Overview

This implementation transforms the ESP32 Embassy HTTP server from a sequential, blocking architecture to a high-performance concurrent system capable of handling multiple simultaneous connections.

## Key Changes Implemented

### 1. Socket Resource Scaling (`wifi.rs`)
- **Before**: `StackResources<3>` - Limited to 3 network sockets
- **After**: `StackResources<10>` - Increased to 10 sockets for concurrent connections

### 2. Connection Management (`http.rs`)
- **Semaphore-based limiting**: Added `GreedySemaphore<8>` to limit concurrent connections
- **Task-per-connection**: Each HTTP connection runs in its own Embassy task
- **Independent buffers**: Moved socket buffers to connection tasks for proper lifetime management

### 3. Timeout Configuration
- **Request start timeout**: 5 seconds
- **Request read timeout**: 10 seconds  
- **Response write timeout**: 5 seconds
- **Persistent connection timeout**: 5 seconds

### 4. Concurrent Architecture

```
Main HTTP Task
    ↓
Acquire Semaphore Permit (max 8)
    ↓
Spawn Connection Task
    ↓
Accept TCP Connection
    ↓
Process HTTP Request
    ↓
Release Permit (automatic on task completion)
```

## Performance Characteristics

### Concurrency Limits
- **Maximum concurrent connections**: 8 (leaves 2 sockets for DHCP/DNS)
- **Socket pool size**: 10 total sockets
- **Task pool size**: 8 connection handler tasks

### Timeout Strategy
- **Read operations**: 5-10 seconds (optimized for reliability)
- **Write operations**: 5 seconds (optimized for responsiveness)
- **Connection lifetime**: Independent per connection

### Resource Management
- **Automatic cleanup**: Semaphore permits released on task completion
- **Buffer allocation**: Per-connection buffers (1KB RX, 1KB TX, 2KB HTTP)
- **Memory safety**: Static allocation with proper lifetime management

## API Endpoints Maintained

The concurrent implementation preserves all existing functionality:

- `GET /` - Returns relay state ("ON" or "OFF")
- `POST /on` - Activates relay
- `POST /off` - Deactivates relay

## Error Handling

- **Connection failures**: Logged but don't block other connections
- **Semaphore exhaustion**: Automatic queuing of new connections
- **Timeout handling**: Per-connection timeouts with graceful cleanup
- **Task spawn failures**: Logged with automatic permit release

## Embassy Patterns Used

- **`#[embassy_executor::task]`**: For both listener and connection handlers
- **`#[embassy_executor::task(pool_size = 8)]`**: For connection handler pool
- **`Spawner`**: For dynamic task creation
- **`GreedySemaphore`**: For connection limiting
- **`Signal`**: For relay control (existing)

## Testing and Verification

The implementation has been verified to:
- ✅ Compile successfully with Rust/Embassy
- ✅ Maintain existing API compatibility
- ✅ Support concurrent connections up to semaphore limit
- ✅ Handle connection failures gracefully
- ✅ Release resources properly on connection close

## Performance Expectations

This implementation should handle:
- **10+ req/s**: With proper concurrent processing
- **Burst traffic**: Up to 8 simultaneous connections
- **Long-lived connections**: With appropriate timeouts
- **Network resilience**: Automatic recovery from individual connection failures

The sequential bottleneck has been eliminated, allowing the ESP32 to fully utilize its networking capabilities for IoT device control.