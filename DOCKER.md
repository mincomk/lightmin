# Lightmin Docker Setup

This directory contains Docker configuration for running the Lightmin smart lighting control system.

## Quick Start

1. **Copy environment configuration:**
   ```bash
   cp .env.example .env
   ```

2. **Edit environment variables:**
   ```bash
   nano .env  # or your preferred editor
   ```
   Configure your smart light device IPs and tokens.

3. **Build and start the services:**
   ```bash
   docker-compose up -d
   ```

4. **Access the application:**
   - Open your browser and navigate to `http://localhost`
   - The API will be available at `http://localhost/api/*`
   - WebSocket connections at `http://localhost/ws`

## Architecture

```
┌─────────────────┐
│     nginx       │ :80 (external)
│   (reverse proxy)│ 
└─────────────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌─────────┐ ┌─────────────┐
│frontend │ │   backend   │ :3000 (internal)
│(static) │ │  (API + WS) │
└─────────┘ └─────────────┘
```

## Services

- **nginx** - Reverse proxy on port 80
- **frontend** - React SPA served by nginx
- **backend** - Node.js API server on internal port 3000

## API Routing

- Frontend routes: `http://localhost/*` → frontend service
- API routes: `http://localhost/api/*` → backend service (with `/api` prefix stripped)
- WebSocket: `http://localhost/ws` → backend websocket endpoint

## Management Commands

### Start services
```bash
docker-compose up -d
```

### Stop services
```bash
docker-compose down
```

### View logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f nginx
```

### Rebuild and restart
```bash
docker-compose up -d --build
```

### Check service health
```bash
docker-compose ps
```

## Development

### Building individual services
```bash
# Backend only
docker-compose build backend

# Frontend only
docker-compose build frontend
```

### Updating configurations
After modifying nginx configurations:
```bash
docker-compose restart nginx
```

After modifying environment variables:
```bash
docker-compose up -d --force-recreate
```

## Troubleshooting

### Common Issues

1. **Port already in use:**
   - Stop other web servers (Apache, nginx, etc.)
   - Or change the `EXTERNAL_PORT` in your `.env` file (e.g., `EXTERNAL_PORT=8080`) and restart the containers.

2. **Device connection errors:**
   - Verify device IPs in `.env` file
   - Ensure devices are accessible from Docker network
   - Check device tokens are correct

3. **Build failures:**
   - Ensure pnpm lock files are present
   - Clean Docker build cache: `docker system prune`

4. **Health check failures:**
   - Check service logs: `docker-compose logs [service-name]`
   - Verify environment variables are set correctly

### Health Checks

All services include health checks:
- **Backend:** `/system/status` endpoint
- **Frontend:** nginx status page
- **Nginx:** `/health` endpoint

Check health status:
```bash
docker-compose ps
```

### Logs

Access detailed logs for debugging:
```bash
# Follow all logs
docker-compose logs -f

# Backend application logs
docker-compose logs -f backend

# Nginx access/error logs
docker-compose logs -f nginx
```

## Configuration

### Environment Variables

See `.env.example` for all available configuration options.

Required variables:
- `LIGHT_BASE_URL` - Minco light API endpoint
- `LIGHT_TOKEN` - Minco light authentication token
- `LIGHT_ID` - Minco light device ID
- `COLORLIGHT1_IP` - Mi Lamp IP address
- `COLORLIGHT1_TOKEN` - Mi Lamp authentication token

### Network Configuration

Services communicate via the `lightmin-network` bridge network. No external network configuration is required.

### Volumes

Currently no persistent volumes are configured. All data is ephemeral and will be lost when containers are removed.

## Security Considerations

- Default configuration uses port 80 (requires sudo on some systems)
- Services run with non-root users in containers
- Network communication is isolated to Docker bridge network
- Environment variables should not be committed to version control