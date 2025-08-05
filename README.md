# Job Scheduler Microservice

A scalable Node.js microservice for scheduling and managing jobs with flexible configuration, comprehensive API endpoints, and production-ready architecture.

## Features

- **Job Scheduling**: Flexible cron-based job scheduling with customizable intervals
- **REST API**: Complete CRUD operations 
- **Database Integration**: Persistent storage with job metadata (name, last run, next run timestamps)
- **Scalable Architecture**: Designed for 10,000+ users and 6,000+ API requests/minute
- **API Documentation**: Interactive Swagger documentation
- **Production Ready**: Following SOLID principles with modular code structure

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Job Queue**: Bull with Redis
- **Scheduling**: node-cron
- **Documentation**: Swagger UI Express



## Installation & Setup

### 1. Clone Repository
```bash
git clone <your-repository-url>
cd scheduler-microservice
npm install
```

### 2. Environment Configuration
```bash
cp .env.example .env
```

Configure `.env`:
```bash
PORT=
NODE_ENV=development
API_URL=http://localhost:3000

DATABASE_URL=

LOG_LEVEL=info

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

 #Redis (for job queue)
REDIS_HOST=upstash.io
REDIS_PORT=
REDIS_PASSWORD=
REDIS_TLS=
```



### 3. Start Services
```bash


# Start application
npm run dev
```

## API Endpoints

Base URL: `http://localhost:3000/api/v1`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/jobs` | List all jobs |
| GET | `/jobs/:id` | Get specific job |
| POST | `/jobs` | Create new job |
| PUT | `/jobs/:id` | Update job |
| DELETE | `/jobs/:id` | Delete job |
| PATCH | `/jobs/:id/pause` | Pause job |
| PATCH | `/jobs/:id/resume` | Resume job |

**Interactive API Documentation:** `http://localhost:3000/api-docs`



```bash
npm start              # Production server
npm run dev            # Development with nodemon
npm test               # Run tests
npm run test:coverage  # Tests with coverage
npm run migrate        # Database migrations
npm run seed           # Seed sample data
npm run lint           # ESLint
npm run build          # Build for production
```

## Testing & Verification

### Health Check
```bash
curl http://localhost:3000/health
```

### API Documentation
Visit: `http://localhost:3000/api-docs`

### Run Tests
```bash
npm test
```

## Architecture & Design

### SOLID Principles Implementation
- **Single Responsibility**: Separate controllers, services, and models
- **Open/Closed**: Extensible job types without modifying core logic
- **Liskov Substitution**: Interchangeable job implementations
- **Interface Segregation**: Focused interfaces for different concerns
- **Dependency Inversion**: Dependency injection for services

### Performance Optimizations
- Connection pooling for database
- Redis caching for frequently accessed data
- Bull queues for reliable job processing
- Database indexing on frequently queried fields
- Rate limiting to prevent API abuse


## Troubleshooting

**Database connection issues:**
- Verify PostgreSQL is running
- Check credentials in `.env`
- Ensure database exists

**Redis connection issues:**
- Start Redis: `redis-server`
- Verify Redis URL in `.env`

**Port conflicts:**
- Change PORT in `.env`
- Kill existing process: `lsof -ti:3000 | xargs kill`
