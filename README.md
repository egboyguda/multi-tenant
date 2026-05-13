# UEP Bite (Multi-Tenant Food Delivery Platform)

Welcome to the **UEP Bite** food delivery system! This application is built with a robust Spring Boot configuration and a high-performance Angular frontend, specifically scaled and styled for the Philippine market (utilizing the PHP currency).

## Tech Stack
| Layer | Technology |
|-------|-----------|
| Frontend | Angular 21, TypeScript, CSS |
| Backend | Spring Boot 4, Java 17, Spring Security, JWT |
| Database | MySQL 8 |
| DevOps | Docker, Docker Compose, Nginx |

---

## Prerequisites

Choose **one** of the two methods below:

### Option A: Docker (Recommended)
- **Docker Desktop** installed and running — [Download](https://www.docker.com/products/docker-desktop/)
- That's it! Everything else is handled automatically.

### Option B: Local Development
- **Node.js** `v18+` (for Frontend)
- **Java** `v17+` (for Backend)
- **MySQL** `v8+` running locally with a database named `multi`

---

## 🐳 Option A: Run with Docker (One Command)

The easiest way to run the entire application — database, backend, and frontend — with a single command.

```bash
# Clone the repo and navigate to the project root
cd multi-tenant

# Build and start all services
docker compose up --build
```

That's it! Docker will:
1. **Start MySQL 8** — creates the `multi` database automatically
2. **Build & start the Spring Boot backend** — waits for MySQL, creates tables, seeds data
3. **Build & serve the Angular frontend** — via Nginx with API proxying

### Access Points
| Service | URL |
|---------|-----|
| 🌐 Frontend | http://localhost |
| 🔌 Backend API | http://localhost:8080/api |
| 🗄️ MySQL | `localhost:3307` (user: `root`, pass: `guda`) |

> **Note:** MySQL is exposed on port `3307` to avoid conflicts with any local MySQL on `3306`.

### Docker Commands Reference

```bash
# Start in background (detached)
docker compose up -d

# View live logs
docker compose logs -f

# View logs for a specific service
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f db

# Stop all services
docker compose down

# Stop and DELETE all data (fresh start)
docker compose down -v

# Rebuild a specific service after code changes
docker compose up --build backend
docker compose up --build frontend
```

---

## 💻 Option B: Run Locally (Development)

### 1. Start MySQL
Make sure MySQL is running locally on port `3306` with:
- **Username:** `root`
- **Password:** `guda`

The database `multi` will be created automatically by Spring Boot.

### 2. Start the Backend (Spring Boot)
```bash
cd backend
./mvnw spring-boot:run        # Linux/Mac
.\mvnw.cmd spring-boot:run    # Windows
```
The backend starts on **http://localhost:8080**.

### 3. Start the Frontend (Angular)
```bash
cd frontend
npm install    # first time only
npm start
```
The frontend starts on **http://localhost:4200** with automatic API proxying to the backend.

---

## Database Seeding

The backend automatically seeds the database on startup using `data.sql` with `INSERT IGNORE` statements. This means:
- **First run:** All seed data (users, restaurants, menu items, orders) is inserted
- **Subsequent runs:** Existing records are skipped — no duplicates

### Force Reseed (Clean Slate)

To completely wipe the database and start fresh:

**Docker:**
```bash
docker compose down -v          # Remove volumes (deletes DB data)
docker compose up --build       # Rebuild and reseed from scratch
```

**Local:**
```bash
cd backend
.\mvnw.cmd spring-boot:run -Dspring-boot.run.arguments="--spring.jpa.hibernate.ddl-auto=create"
```
> ⚠️ **Warning:** This will DROP all existing tables and recreate them from scratch.

---

## Test Accounts

All seeded accounts use the password: **`password123`**

| Email | Role | Dashboard |
|-------|------|-----------|
| `admin@uepbite.com` | System Admin | `/admin` — Global platform monitoring |
| `customer@uepbite.com` | Customer | `/dashboard` — Personal order tracking |
| `owner@uepbite.com` | Restaurant Owner | `/owner` — Manila Fiesta Chicken management |
| `owner2@uepbite.com` | Restaurant Owner | `/owner` — Tito Roy's Pizza management |
| `owner3@uepbite.com` | Restaurant Owner | `/owner` — Tokyo Zen Sushi management |
| `owner4@uepbite.com` | Restaurant Owner | `/owner` — Lola's Bakery management |
| `owner5@uepbite.com` | Restaurant Owner | `/owner` — Green Life Salads management |

---

## Project Structure

```
multi-tenant/
├── docker-compose.yml          # Docker orchestration (MySQL + Backend + Frontend)
├── backend/
│   ├── Dockerfile              # Multi-stage: Maven build → JRE runtime
│   ├── pom.xml                 # Spring Boot 4 + JPA + Security + JWT
│   ├── src/main/java/          # Controllers, Models, Security, Config
│   └── src/main/resources/
│       ├── application.properties
│       └── data.sql            # Seed data (INSERT IGNORE)
└── frontend/
    ├── Dockerfile              # Multi-stage: Node build → Nginx serve
    ├── nginx.conf              # API proxy + SPA routing
    ├── proxy.conf.json         # Dev proxy (ng serve → backend)
    ├── angular.json
    └── src/app/                # Components, Services, Guards
```
