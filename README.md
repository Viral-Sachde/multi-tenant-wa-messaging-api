# Multi-Tenant WhatsApp Messaging API

A REST API that wraps WAHA (WhatsApp HTTP API) for multi-tenant messaging. Built with NestJS and Prisma. Each company gets their own WhatsApp sessions and users have different permission levels.

## What it does

Multi-tenant messaging service where different companies can manage their own WhatsApp sessions. Users have roles like admin, manager, agent, auditor with different permissions. Handles sending messages, receiving webhooks, and keeps everything isolated between tenants.

## Tech stuff

- NestJS with TypeScript (solid backend framework)
- Prisma ORM with PostgreSQL (Neon works great)
- JWT auth with access + refresh tokens
- Auto-generated Swagger docs
- Rate limiting and security middleware
- WAHA integration for WhatsApp functionality

## Quick setup

Need Node.js 18+, PostgreSQL database, and Docker for WAHA.

### Install dependencies
```bash
git clone <repo-url>
cd multi-tenant-whatsapp-api
npm install
```

### Environment config
Copy `.env.example` to `.env` and fill in your details:

```env
# Database
DATABASE_URL="postgresql://user:pass@hostname/messaging_db"

# JWT secrets (change these in prod!)
JWT_SECRET="your-jwt-secret-256-bit"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_SECRET="your-refresh-secret-256-bit"
REFRESH_TOKEN_EXPIRES_IN="7d"

# WAHA integration
WAHA_BASE_URL="http://localhost:3001"
WAHA_API_KEY="your-waha-api-key"
WAHA_WEBHOOK_SECRET="your-webhook-secret"

# App settings
PORT=3000
NODE_ENV=development
CORS_ORIGIN="http://localhost:3000"
```

### Database setup
```bash
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```

### Run the app
```bash
# Dev mode
npm run start:dev

# Prod mode
npm run build
npm run start:prod
```

## Docker setup (optional but recommended)

### Files you need to create

Check the `example-dockerfiles/` folder for all Docker-related files:
- `Dockerfile`
- `docker-compose.yml` 
- `.dockerignore`

Copy these files to your project root when you want to use Docker.

### Option 1: Just WAHA container
If you want to run just WAHA in Docker and everything else locally:

```bash
docker run -it --rm -p 3001:3001/tcp -e WAHA_API_KEY=your-waha-api-key devlikeapro/waha
```

### Option 2: Full Docker setup
Copy the files from `example-dockerfiles/` to your project root, then use these commands:

**Full Docker setup:**
```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop everything
docker-compose down

# Rebuild after code changes
docker-compose up --build

# Remove everything including volumes
docker-compose down -v
```

**Individual service commands:**
```bash
# Start just database
docker-compose up -d db

# Start just WAHA
docker-compose up -d waha

# Restart API after changes
docker-compose restart api
```

**Useful Docker commands:**
```bash
# See running containers
docker ps

# Execute commands in running container
docker-compose exec api npm run test

# View container logs
docker-compose logs api

# Clean up unused Docker resources
docker system prune
```

### Docker vs Local development

**Use Docker when:**
- You want isolated environments
- Team wants same setup across machines
- Deploying to production
- Don't want to install PostgreSQL locally

**Use local when:**
- Faster development iterations
- Easier debugging
- You already have local PostgreSQL setup
- Learning/experimenting with the code

## API docs

Once running, check out:
- API base: `http://localhost:3000/api`
- Swagger docs: `http://localhost:3000/api/docs`

## Demo login

Default demo account:
- Email: `admin@demo.com`
- Password: `password123`
- Role: `TENANT_ADMIN`

## Key endpoints

### Auth stuff
- `POST /auth/login` - Login and get JWT tokens
- `POST /auth/refresh` - Refresh your access token

### Tenant management (admin only)
- `POST /tenants` - Create new tenant
- `GET /tenants/:id` - Get tenant info

### User management (tenant admin only)
- `POST /users` - Add user to tenant
- `GET /users/me` - Your profile info

### WhatsApp sessions
- `POST /waha/sessions` - Create new WhatsApp session
- `GET /waha/sessions` - List your sessions
- `POST /waha/sessions/:id/stop` - Stop a session

### Messaging
- `POST /messages/send` - Send message through session
- `GET /messages` - View message history

### Webhooks
- `POST /webhooks/waha` - Receive WhatsApp messages (public endpoint)

### Health checks
- `GET /integrations/waha/health` - Check if WAHA is working

## User roles and what they can do

**TENANT_ADMIN** - Boss mode, can do everything in their company
**MANAGER** - Can create campaigns, send messages, view reports
**AGENT** - Can send/receive messages, view assigned conversations
**AUDITOR** - Read-only access, can see everything but can't change anything

## Database schema

Pretty straightforward setup:
- **Tenant** - Companies using the system
- **User** - People within companies, each has a role
- **WahaSession** - WhatsApp session data per tenant
- **Message** - All messages in/out with tenant isolation

Every table has `tenantId` to keep data separated between companies. No cross-tenant data leaks.

## Security features

### Tenant isolation
Most important part - every request is scoped to the user's tenant. Server-side guards make sure users can't access other companies' data.

### Authentication
JWT access tokens (15min) + refresh tokens (7 days). Passwords hashed with bcrypt. Rate limiting on login endpoints.

### API security
CORS protection, helmet security headers, input validation on everything, structured error messages that don't leak sensitive info.

### WAHA security
All WAHA requests use API key authentication. Webhook endpoint validates secret tokens.

## WAHA integration

### Session management
Create WhatsApp sessions, get QR codes for pairing, start/stop sessions. Session status synced with database.

### Message flow
Send text messages through active sessions. Receive incoming messages via webhooks. All messages stored with tenant isolation.

### Webhook handling
Automatic processing of inbound messages, session updates, QR refreshes. Resilient error handling.

## Testing

Run the test suite:
```bash
# Unit tests
npm run test

# Integration tests (includes tenant isolation)
npm run test:e2e

# Coverage
npm run test:cov
```

Key tests cover:
- Auth flow with good/bad credentials
- Tenant isolation (critical - users can't see other tenant's data)
- Role permissions (agents can't create sessions, etc.)
- WAHA health checks
- Message sending with mocked WAHA

## File structure

```
src/
├── auth/           # JWT auth, login, guards
├── tenants/        # Tenant CRUD
├── users/          # User management
├── waha/           # WhatsApp session handling
├── messages/       # Send/receive messages
├── webhooks/       # Inbound message processing
├── integrations/   # Health checks
├── common/         # Shared stuff (decorators, filters)
├── prisma/         # Database client
├── config/         # App configuration
└── main.ts         # App entry point
```

Standard NestJS structure with clear separation. Each module handles its own thing.

## Development workflow

### Adding features
1. Create new module with controller/service/DTOs
2. Add to main `AppModule`
3. Set up proper guards and validation
4. Add Swagger documentation
5. Write tests covering permissions and tenant isolation

### Common patterns
- Every endpoint needs tenant isolation
- Use `@Roles()` decorator for permissions
- Validate all inputs with class-validator
- Return consistent error shapes
- Log important actions

## Production deployment

### Security checklist
- Change JWT secrets to secure 256-bit keys
- Use production PostgreSQL with SSL
- Configure CORS for your domains
- Set proper rate limits
- Secure WAHA API keys
- Enable request logging
- Set up monitoring

### Environment setup
Make sure to update all the placeholder values in `.env` for production. Especially the JWT secrets and database credentials.

## Troubleshooting

### Common issues
- **WAHA not connecting**: Check API key and base URL
- **Tenant isolation failing**: Verify guards are applied to all endpoints
- **JWT issues**: Check token expiration and secrets
- **Database errors**: Verify connection string and migrations

### Debug mode
Set `NODE_ENV=development` and check logs for detailed error messages.

## Contributing

Standard GitHub workflow:
1. Fork repo
2. Create feature branch
3. Add tests
4. Make sure everything passes
5. Submit PR

Keep tenant isolation in mind for any new features. When in doubt, add more tests.

## What makes this project special

Built with AI assistance but designed by humans. Focuses on real-world multi-tenant security patterns. Production-ready with proper error handling, testing, and documentation.

The WAHA integration is solid and the role-based permissions actually work. Docker setup is optional but recommended for consistency across environments.