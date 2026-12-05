# AetherFlow — Distributed Workflow Orchestration & Observability Platform

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen.svg)](https://github.com/example/aetherflow)
[![Coverage](https://img.shields.io/badge/coverage-94.2%25-brightgreen.svg)](https://github.com/example/aetherflow)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/version-2.14.0-informational.svg)](https://github.com/example/aetherflow/releases)
[![Docker Pulls](https://img.shields.io/badge/docker-1.2M%2B-blue.svg)](https://hub.docker.com/r/example/aetherflow)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/example/aetherflow/pulls)

> **Note:** This is a comprehensive demo `README.md` showcasing structured Markdown documentation, tables, lists, architecture diagrams, technology stacks, local setup instructions, API references, and operational runbooks.

---

## Table of Contents

1. [Overview](#overview)
2. [Key Features](#key-features)
3. [Architecture & System Design](#architecture--system-design)
4. [Technology Stack & Usage](#technology-stack--usage)
5. [Prerequisites & System Requirements](#prerequisites--system-requirements)
6. [Local Development Setup](#local-development-setup)
   - [Quick Start with Docker Compose](#quick-start-with-docker-compose)
   - [Manual Local Setup](#manual-local-setup)
   - [IDE & Tooling Configuration](#ide--tooling-configuration)
7. [Environment Variables & Configuration](#environment-variables--configuration)
8. [Project Structure](#project-structure)
9. [API Reference](#api-reference)
   - [Authentication](#authentication)
   - [REST Endpoints](#rest-endpoints)
   - [WebSocket Events](#websocket-events)
   - [Error Codes](#error-codes)
10. [CLI Reference](#cli-reference)
11. [Database Schema & Migrations](#database-schema--migrations)
12. [Testing & Quality Assurance](#testing--quality-assurance)
13. [Deployment & Production Guide](#deployment--production-guide)
    - [Kubernetes & Helm](#kubernetes--helm)
    - [CI/CD Pipeline](#cicd-pipeline)
14. [Security & Compliance](#security--compliance)
15. [Performance Benchmarks](#performance-benchmarks)
16. [Troubleshooting & FAQ](#troubleshooting--faq)
17. [Roadmap](#roadmap)
18. [Changelog](#changelog)
19. [Contributing](#contributing)
20. [License & Acknowledgments](#license--acknowledgments)

---

## Overview

**AetherFlow** is a high-throughput, fault-tolerant distributed workflow orchestration and real-time observability platform built for modern cloud-native engineering teams. It enables developers to define, schedule, execute, and monitor complex directed acyclic graphs (DAGs), event-driven pipelines, and long-running microservices sagas with deterministic replay and sub-second latency.

Whether you are orchestrating machine learning training pipelines, financial settlement workflows, ETL data ingestion jobs, or multi-region infrastructure automation, AetherFlow provides:

- **Deterministic Execution Engine:** Guarantees exactly-once step semantics using idempotency keys and distributed write-ahead logs.
- **Unified Observability:** Built-in OpenTelemetry tracing, Prometheus metrics, and structured JSON logging out of the box.
- **Polyglot Worker SDKs:** First-class support for TypeScript, Go, Python, and Rust workers communicating over gRPC.
- **Zero-Downtime Upgrades:** Rolling worker deployments with graceful task draining and versioned workflow definitions.

---

## Key Features

### Core Capabilities

- **DAG & State Machine Orchestration**
  - Conditional branching, parallel fan-out/fan-in, and dynamic sub-workflows.
  - Built-in retry policies (exponential backoff, jitter, circuit breakers, and dead-letter queues).
  - Cron-based scheduling with timezone awareness and holiday calendars.
- **Real-Time Control Plane**
  - Interactive web dashboard for visualizing live execution graphs and step payloads.
  - Pause, resume, cancel, or replay workflows from any historical checkpoint.
  - Live log streaming via Server-Sent Events (SSE) and WebSockets.
- **Enterprise Security**
  - Role-Based Access Control (RBAC) with fine-grained namespace isolation.
  - OIDC / SAML 2.0 Single Sign-On (SSO) integration.
  - Envelope encryption at rest for sensitive workflow payloads using KMS/Vault.
- **Developer Experience**
  - Hot-reloading local dev server with an embedded SQLite/memory backend.
  - Strongly-typed SDKs with full IDE autocomplete and schema validation.
  - Declarative YAML/JSON workflow definitions alongside code-first definitions.

### Feature Comparison Matrix

| Feature | Community Edition | Pro Edition | Enterprise Edition |
| :--- | :---: | :---: | :---: |
| Core DAG Engine | Yes | Yes | Yes |
| Max Concurrent Workflows | 500 | 10,000 | Unlimited |
| Worker SDKs (TS, Go, Python) | Yes | Yes | Yes |
| Rust & Java Worker SDKs | Community | Yes | Yes |
| Multi-Tenancy & Namespaces | 1 Namespace | Up to 25 | Unlimited |
| RBAC & Audit Logging | Basic | Advanced | Full + SIEM Export |
| SAML 2.0 / OIDC SSO | No | Yes | Yes |
| Payload Encryption (KMS) | No | Optional | Included |
| Multi-Region Active-Active | No | No | Yes |
| SLA & Support | Community Forum | 8x5 Email | 24x7 Dedicated |

---

## Architecture & System Design

AetherFlow follows a modular, decoupled microservices architecture separating the **Control Plane**, **Execution Engine**, **Worker Pool**, and **Observability Pipeline**.

```mermaid
flowchart TD
    Client["Web UI / CLI / External APIs"] --> Gateway["API Gateway (Envoy / Nginx)"]
    Gateway --> Auth["Auth Service (OIDC / JWT)"]
    Gateway --> Control["Control Plane API (Go / gRPC + REST)"]
    Control --> DB[("PostgreSQL (Primary State)")]
    Control --> Cache[("Redis Cluster (Locks & Ephemeral State)")]
    Control --> Queue["NATS JetStream / Kafka (Task Queues)"]
    Queue --> Scheduler["Distributed Scheduler"]
    Scheduler --> Workers["Polyglot Worker Pool (Go / TS / Python / Rust)"]
    Workers --> Storage[("S3 / MinIO (Large Payloads & Artifacts)")]
    Control --> OTel["OpenTelemetry Collector"]
    Workers --> OTel
    OTel --> Prometheus["Prometheus (Metrics)"]
    OTel --> Jaeger["Tempo / Jaeger (Traces)"]
    OTel --> Loki["Loki (Logs)"]
```

### Component Responsibilities

| Component | Language / Tech | Responsibility | Scaling Strategy |
| :--- | :--- | :--- | :--- |
| **API Gateway** | Envoy / NGINX | TLS termination, rate limiting, routing | Horizontal (HPA on CPU/RPS) |
| **Control Plane** | Go 1.23 | Workflow CRUD, validation, gRPC/REST endpoints | Stateless horizontal scaling |
| **Scheduler** | Go 1.23 | Cron evaluation, timer wheel, task dispatching | Partitioned leader election |
| **Worker Pool** | TS / Go / Python | Executes user-defined task handlers | Autoscaled on queue depth |
| **State Store** | PostgreSQL 16 | Durable workflow history, audit logs, metadata | Read replicas + Citus sharding |
| **Message Broker** | NATS JetStream | Low-latency task distribution & heartbeats | Clustered (3-5 nodes) |
| **Cache Layer** | Redis 7 | Distributed locks, rate limits, session cache | Redis Cluster (6+ nodes) |
| **Artifact Store** | MinIO / AWS S3 | Payloads > 256 KB, execution logs, snapshots | Managed object storage |

---

## Technology Stack & Usage

### Frontend Stack

| Technology | Version | Purpose | Why We Chose It |
| :--- | :--- | :--- | :--- |
| **React** | 18.3.x | UI component library | Mature ecosystem and concurrent rendering |
| **TypeScript** | 5.6.x | Static type safety | Prevents runtime regressions in complex state |
| **Vite** | 5.4.x | Build tool & dev server | Sub-second HMR and optimized production bundles |
| **Tailwind CSS** | 3.4.x | Utility-first styling | Rapid UI iteration and consistent design tokens |
| **TanStack Query** | 5.x | Server state management | Automatic caching, polling, and optimistic updates |
| **React Flow** | 11.x | Interactive DAG visualizer | Smooth pan/zoom canvas for large workflow graphs |
| **Zustand** | 4.5.x | Client UI state | Minimal boilerplate compared to Redux |
| **Vitest** | 2.x | Unit & component testing | Native Vite integration and fast execution |

### Backend & Infrastructure Stack

| Technology | Version | Purpose | Usage Details |
| :--- | :--- | :--- | :--- |
| **Go** | 1.23 | Control plane & scheduler | High concurrency with goroutines and low memory footprint |
| **gRPC & Protobuf** | v3 | Internal RPC & worker protocol | Strongly-typed contracts and bidirectional streaming |
| **PostgreSQL** | 16.4 | Primary relational database | ACID guarantees for workflow state transitions |
| **Redis** | 7.2 | Caching & distributed locks | Redlock implementation and pub/sub notifications |
| **NATS JetStream** | 2.10 | Event streaming & task queues | Lightweight, persistent, and easy to cluster |
| **Docker** | 26.x | Containerization | Consistent dev/prod parity via multi-stage builds |
| **Kubernetes** | 1.30 | Container orchestration | Automated rollouts, self-healing, and HPA |
| **Terraform** | 1.9 | Infrastructure as Code | Provisioning VPCs, RDS, EKS, and S3 buckets |
| **OpenTelemetry** | 1.28 | Telemetry collection | Vendor-neutral traces, metrics, and logs |

---

## Prerequisites & System Requirements

### Required Software

Before setting up AetherFlow locally, ensure the following tools are installed on your machine:

| Tool | Minimum Version | Recommended | Installation Check Command |
| :--- | :--- | :--- | :--- |
| **Git** | 2.40+ | Latest | `git --version` |
| **Docker Desktop / Engine** | 24.0+ | 26.x | `docker --version` |
| **Docker Compose** | 2.20+ | 2.27+ | `docker compose version` |
| **Node.js** | 20.11 LTS | 22.x LTS | `node -v` |
| **pnpm** | 9.0+ | 9.10+ | `pnpm -v` |
| **Go** | 1.22+ | 1.23+ | `go version` |
| **Python** *(optional)* | 3.11+ | 3.12+ | `python --version` |
| **Make** | 4.0+ | Latest | `make --version` |

### Hardware Recommendations

| Environment | CPU Cores | RAM | Disk Space | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Minimal Local Dev** | 2 vCPU | 4 GB | 10 GB | Embedded SQLite mode without observability stack |
| **Full Local Stack** | 4+ vCPU | 8 GB | 25 GB | Includes Postgres, Redis, NATS, Prometheus, Grafana |
| **Staging Cluster** | 8 vCPU | 16 GB | 100 GB | 3-node Kubernetes cluster |
| **Production (Small)** | 16 vCPU | 32 GB | 500 GB SSD | Handles up to ~5,000 tasks/sec |
| **Production (Large)** | 64+ vCPU | 128 GB | 2 TB NVMe | Multi-AZ HA setup with dedicated DB nodes |

---

## Local Development Setup

You can run AetherFlow locally using either **Docker Compose** (recommended for most users) or **Manual Native Setup** (recommended for core contributors).

### Quick Start with Docker Compose

1. **Clone the repository:**
   ```bash
   git clone https://github.com/example/aetherflow.git
   cd aetherflow
   ```

2. **Copy the example environment file:**
   ```bash
   cp .env.example .env
   ```

3. **Start the entire stack:**
   ```bash
   docker compose up -d
   ```

4. **Verify all services are healthy:**
   ```bash
   docker compose ps
   ```

5. **Run database migrations and seed demo data:**
   ```bash
   docker compose exec control-plane ./aetherflow migrate up
   docker compose exec control-plane ./aetherflow seed --demo
   ```

6. **Access the services:**

   | Service | URL | Default Credentials |
   | :--- | :--- | :--- |
   | **Web Dashboard** | `http://localhost:3000` | `admin@aetherflow.local` / `admin123!` |
   | **Control Plane API** | `http://localhost:8080` | Bearer token via `/api/v1/auth/login` |
   | **Swagger / OpenAPI UI** | `http://localhost:8080/docs` | None required |
   | **Grafana** | `http://localhost:3001` | `admin` / `admin` |
   | **Prometheus** | `http://localhost:9090` | None required |
   | **MinIO Console** | `http://localhost:9001` | `minioadmin` / `minioadmin` |
   | **MailHog (Email Testing)** | `http://localhost:8025` | None required |

---

### Manual Local Setup

If you prefer running the backend and frontend directly on your host OS for faster debugging:

#### Step 1: Start Supporting Infrastructure Only

```bash
docker compose up -d postgres redis nats minio
```

#### Step 2: Set Up the Go Control Plane

```bash
cd apps/control-plane
go mod download
cp .env.example .env
go run cmd/server/main.go migrate up
go run cmd/server/main.go serve --dev
```

#### Step 3: Set Up the Frontend Dashboard

```bash
cd apps/web
pnpm install
pnpm dev
```

#### Step 4: Start a Demo Worker

```bash
cd examples/ts-worker
pnpm install
pnpm start
```

#### Step 5: Trigger Your First Demo Workflow

```bash
curl -X POST http://localhost:8080/api/v1/workflows/demo-etl/runs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer dev-token-123" \
  -d '{
    "input": {
      "source": "s3://demo-bucket/events-2026.parquet",
      "destination": "warehouse.analytics_events",
      "dryRun": false
    }
  }'
```

---

### IDE & Tooling Configuration

#### VS Code Recommended Extensions

Create or use `.vscode/extensions.json`:

```json
{
  "recommendations": [
    "golang.go",
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    "ms-azuretools.vscode-docker",
    "zxh404.vscode-proto3",
    "redhat.vscode-yaml"
  ]
}
```

#### Pre-Commit Hooks

We use `lefthook` (or `pre-commit`) to enforce formatting, linting, and secret scanning before commits:

```bash
# Install git hooks
make hooks-install

# Run all checks manually
make lint
```

---

## Environment Variables & Configuration

### Core Configuration Matrix

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `AETHER_ENV` | Yes | `development` | Runtime environment (`development`, `staging`, `production`) |
| `AETHER_PORT` | No | `8080` | HTTP server listening port |
| `AETHER_GRPC_PORT` | No | `9090` | gRPC server listening port |
| `AETHER_LOG_LEVEL` | No | `info` | Log verbosity (`debug`, `info`, `warn`, `error`) |
| `AETHER_LOG_FORMAT` | No | `json` | Log format (`json`, `pretty`) |
| `DATABASE_URL` | Yes | `postgres://postgres:postgres@localhost:5432/aetherflow?sslmode=disable` | PostgreSQL connection string |
| `DB_MAX_OPEN_CONNS` | No | `50` | Maximum open database connections |
| `DB_MAX_IDLE_CONNS` | No | `10` | Maximum idle database connections |
| `REDIS_URL` | Yes | `redis://localhost:6379/0` | Redis connection URI |
| `NATS_URL` | Yes | `nats://localhost:4222` | NATS JetStream cluster URL |
| `S3_ENDPOINT` | No | `http://localhost:9000` | S3-compatible object storage endpoint |
| `S3_BUCKET` | No | `aetherflow-artifacts` | Bucket name for large payloads |
| `S3_ACCESS_KEY` | No | `minioadmin` | S3 access key ID |
| `S3_SECRET_KEY` | No | `minioadmin` | S3 secret access key |
| `JWT_SECRET` | Yes | *(none)* | HMAC-SHA256 signing secret (min 32 chars in prod) |
| `JWT_EXPIRY` | No | `24h` | Access token lifetime |
| `OIDC_ISSUER_URL` | No | *(none)* | External OIDC provider URL (e.g. Auth0, Okta, Keycloak) |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | No | `http://localhost:4317` | OpenTelemetry gRPC collector endpoint |
| `RATE_LIMIT_RPS` | No | `1000` | Global API requests per second per IP |
| `WORKER_CONCURRENCY` | No | `32` | Default concurrent tasks per worker instance |

### Example `aetherflow.yaml` Configuration

```yaml
server:
  http_port: 8080
  grpc_port: 9090
  read_timeout: 15s
  write_timeout: 30s
  cors:
    allowed_origins:
      - "http://localhost:3000"
      - "https://app.aetherflow.io"
    allow_credentials: true

database:
  driver: postgres
  max_open_conns: 50
  max_idle_conns: 10
  conn_max_lifetime: 30m

scheduler:
  tick_interval: 100ms
  lease_duration: 30s
  max_retries_default: 3
  backoff_multiplier: 2.0

observability:
  metrics_enabled: true
  tracing_sample_rate: 0.25
  service_name: "aetherflow-control-plane"
```

---

## Project Structure

```text
aetherflow/
├── .github/
│   ├── workflows/                  # GitHub Actions CI/CD pipelines
│   └── ISSUE_TEMPLATE/             # Bug report & feature request templates
├── apps/
│   ├── control-plane/              # Go backend service
│   │   ├── cmd/                    # CLI & server entrypoints
│   │   ├── internal/
│   │   │   ├── api/                # REST & gRPC handlers
│   │   │   ├── auth/               # JWT, OIDC, RBAC middleware
│   │   │   ├── engine/             # DAG evaluator & state machine
│   │   │   ├── scheduler/          # Cron & timer wheel
│   │   │   └── store/              # PostgreSQL & Redis repositories
│   │   ├── migrations/             # SQL migration files
│   │   └── Dockerfile
│   └── web/                        # React + Vite frontend dashboard
│       ├── src/
│       │   ├── components/         # Reusable UI primitives
│       │   ├── features/           # Workflow graph, runs, settings
│       │   ├── hooks/              # Custom React hooks
│       │   ├── lib/                # API clients & utilities
│       │   └── pages/              # Route views
│       └── Dockerfile
├── packages/
│   ├── proto/                      # Shared Protobuf definitions
│   ├── sdk-ts/                     # TypeScript Worker & Client SDK
│   ├── sdk-go/                     # Go Worker & Client SDK
│   └── sdk-py/                     # Python Worker & Client SDK
├── deploy/
│   ├── helm/                       # Helm chart for Kubernetes
│   ├── terraform/                  # AWS/GCP IaC modules
│   └── docker-compose.yml          # Local development stack
├── docs/                           # Extended architecture & ADRs
├── examples/                       # Sample workflows & worker projects
├── scripts/                        # Helper scripts for dev & release
├── .env.example
├── Makefile
└── README.md
```

---

## API Reference

### Authentication

All API requests (except `/healthz` and `/api/v1/auth/login`) require an `Authorization` header with a valid JWT Bearer token or API Key:

```http
Authorization: Bearer <your_jwt_or_api_key>
```

### REST Endpoints

#### System & Health

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/healthz` | Liveness probe | No |
| `GET` | `/readyz` | Readiness probe (checks DB, Redis, NATS) | No |
| `GET` | `/metrics` | Prometheus metrics endpoint | No |
| `GET` | `/api/v1/version` | Returns build version and commit SHA | No |

#### Workflows

| Method | Endpoint | Description | Required Role |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/workflows` | List all workflow definitions (paginated) | `viewer` |
| `POST` | `/api/v1/workflows` | Register or update a workflow definition | `developer` |
| `GET` | `/api/v1/workflows/:id` | Get workflow metadata and DAG schema | `viewer` |
| `DELETE` | `/api/v1/workflows/:id` | Archive/delete a workflow definition | `admin` |
| `POST` | `/api/v1/workflows/:id/validate` | Dry-run validate DAG for cycles/errors | `developer` |

#### Workflow Runs

| Method | Endpoint | Description | Required Role |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/runs` | List workflow runs with filters (`status`, `since`) | `viewer` |
| `POST` | `/api/v1/workflows/:id/runs` | Trigger a new workflow run | `operator` |
| `GET` | `/api/v1/runs/:runId` | Get detailed run state and step statuses | `viewer` |
| `POST` | `/api/v1/runs/:runId/cancel` | Cancel an in-progress workflow run | `operator` |
| `POST` | `/api/v1/runs/:runId/pause` | Pause execution before next step | `operator` |
| `POST` | `/api/v1/runs/:runId/resume` | Resume a paused workflow run | `operator` |
| `POST` | `/api/v1/runs/:runId/replay` | Replay from a specific failed/completed step | `developer` |
| `GET` | `/api/v1/runs/:runId/logs` | Fetch or stream logs for a run | `viewer` |

#### Workers & Queues

| Method | Endpoint | Description | Required Role |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/workers` | List connected workers and heartbeats | `viewer` |
| `POST` | `/api/v1/workers/:id/drain` | Gracefully drain a worker before shutdown | `admin` |
| `GET` | `/api/v1/queues` | Inspect task queue depths and lag | `viewer` |

### Example Request & Response

**Request:**
```bash
curl -s -X GET "http://localhost:8080/api/v1/runs/run_01J9X8K2M4P5" \
  -H "Authorization: Bearer $TOKEN" | jq .
```

**Response (`200 OK`):**
```json
{
  "id": "run_01J9X8K2M4P5",
  "workflowId": "demo-etl",
  "workflowVersion": 3,
  "status": "RUNNING",
  "triggeredBy": "schedule:nightly-sync",
  "startedAt": "2026-12-05T14:00:00Z",
  "updatedAt": "2026-12-05T14:00:12Z",
  "steps": [
    {
      "id": "extract",
      "status": "SUCCEEDED",
      "attempt": 1,
      "durationMs": 4210
    },
    {
      "id": "transform",
      "status": "RUNNING",
      "attempt": 1,
      "workerId": "worker-us-east-04"
    },
    {
      "id": "load",
      "status": "PENDING",
      "attempt": 0
    }
  ]
}
```

### WebSocket Events

Connect to `ws://localhost:8080/api/v1/ws/runs/:runId` to receive real-time execution updates:

| Event Type | Payload Summary | Trigger |
| :--- | :--- | :--- |
| `run.started` | `{ runId, startedAt }` | Run transitions from `QUEUED` to `RUNNING` |
| `step.started` | `{ runId, stepId, workerId, attempt }` | Worker picks up a task |
| `step.log` | `{ runId, stepId, level, message, ts }` | Task emits a structured log line |
| `step.completed` | `{ runId, stepId, durationMs, outputRef }` | Task finishes successfully |
| `step.failed` | `{ runId, stepId, error, retryable }` | Task throws an error or times out |
| `run.completed` | `{ runId, status, finishedAt, durationMs }` | All terminal DAG nodes complete |

### Error Codes

| HTTP Status | Internal Code | Meaning | Recommended Action |
| :---: | :--- | :--- | :--- |
| `400` | `INVALID_DAG_CYCLE` | Workflow definition contains a cycle | Remove circular dependencies |
| `401` | `UNAUTHORIZED` | Missing or expired JWT token | Refresh token via `/auth/login` |
| `403` | `FORBIDDEN_NAMESPACE` | User lacks role in target namespace | Request access from workspace admin |
| `404` | `WORKFLOW_NOT_FOUND` | Requested workflow ID does not exist | Verify workflow ID and namespace |
| `409` | `IDEMPOTENCY_CONFLICT` | Run with same idempotency key already exists | Use existing `runId` or new key |
| `422` | `SCHEMA_VALIDATION_FAILED` | Input payload does not match JSON Schema | Fix payload fields per error details |
| `429` | `RATE_LIMIT_EXCEEDED` | Client exceeded `RATE_LIMIT_RPS` | Back off using `Retry-After` header |
| `503` | `BROKER_UNAVAILABLE` | NATS JetStream cluster unreachable | Check broker health and network |

---

## CLI Reference

The `aether` CLI simplifies local development, workflow deployment, and incident debugging.

### Installation

```bash
# macOS / Linux (Homebrew)
brew install example/tap/aether

# Windows (Scoop)
scoop install aether

# npm / pnpm global install
pnpm add -g @aetherflow/cli
```

### Common Commands

| Command | Description | Example |
| :--- | :--- | :--- |
| `aether login` | Authenticate CLI with control plane | `aether login --url https://flow.company.com` |
| `aether init` | Scaffold a new workflow project | `aether init my-pipeline --template ts` |
| `aether dev` | Start local embedded server + hot reload | `aether dev --port 8080` |
| `aether deploy` | Validate and push workflow definitions | `aether deploy -f workflow.yaml` |
| `aether run` | Trigger a workflow run from CLI | `aether run demo-etl --input '{"env":"prod"}'` |
| `aether status` | Watch live status of a workflow run | `aether status run_01J9X8K2M4P5 --watch` |
| `aether logs` | Stream logs for a specific run or step | `aether logs run_01J9X8K2M4P5 --step transform` |
| `aether replay` | Replay a failed run from a step | `aether replay run_01J9X8K2M4P5 --from transform` |
| `aether doctor` | Diagnose local environment & connectivity | `aether doctor` |

---

## Database Schema & Migrations

AetherFlow uses PostgreSQL 16 as its source of truth. Migrations are managed via `golang-migrate` and stored in `apps/control-plane/migrations/`.

### Core Tables Overview

| Table Name | Purpose | Primary Key | Partitioning Strategy |
| :--- | :--- | :--- | :--- |
| `namespaces` | Multi-tenant isolation boundaries | `id (uuid)` | Unpartitioned |
| `workflows` | Versioned DAG definitions | `(id, version)` | Unpartitioned |
| `workflow_runs` | Execution instances and statuses | `id (ulid)` | Range partitioned by `created_at` (monthly) |
| `step_executions` | Individual task attempts & timing | `id (ulid)` | Range partitioned by `created_at` (monthly) |
| `execution_events` | Append-only event sourcing log | `(run_id, seq_id)` | Hash partitioned by `run_id` |
| `schedules` | Cron & interval triggers | `id (uuid)` | Unpartitioned |
| `api_keys` | Hashed service account credentials | `id (uuid)` | Unpartitioned |
| `audit_logs` | Immutable security & admin actions | `id (bigserial)` | Range partitioned by `occurred_at` |

### Running Migrations

```bash
# Check current migration version
make migrate-status

# Apply all pending migrations
make migrate-up

# Rollback the last migration
make migrate-down STEPS=1

# Create a new migration file
make migrate-create NAME=add_webhook_subscriptions
```

---

## Testing & Quality Assurance

We maintain strict quality gates across all layers of the stack.

### Test Suites

| Suite | Tooling | Command | Target Coverage | Avg Duration |
| :--- | :--- | :--- | :---: | :---: |
| **Go Unit Tests** | `go test -race` | `make test-go` | > 85% | ~18s |
| **Frontend Unit Tests** | `Vitest` + Testing Library | `make test-web` | > 80% | ~12s |
| **SDK Unit Tests** | `Vitest` / `pytest` / `go test` | `make test-sdks` | > 90% | ~25s |
| **Integration Tests** | Testcontainers (Postgres/Redis/NATS) | `make test-integration` | Critical paths | ~1m 40s |
| **End-to-End (E2E)** | Playwright | `make test-e2e` | Core user flows | ~2m 15s |
| **Load & Chaos Tests** | `k6` + Toxiproxy | `make test-load` | 5,000 RPS | ~5m 00s |

### Running Tests Locally

```bash
# Run all fast unit tests
make test

# Run integration tests (requires Docker running)
make test-integration

# Generate combined HTML coverage report
make coverage
```

---

## Deployment & Production Guide

### Kubernetes & Helm

AetherFlow provides an official Helm chart in `deploy/helm/aetherflow`.

#### Install via Helm

```bash
helm repo add aetherflow https://charts.aetherflow.io
helm repo update

helm upgrade --install aetherflow aetherflow/aetherflow \
  --namespace aetherflow \
  --create-namespace \
  --values values-production.yaml
```

#### Key Helm Values

| Parameter | Default | Production Recommendation | Description |
| :--- | :--- | :--- | :--- |
| `controlPlane.replicas` | `1` | `3+` | Number of Control Plane pods |
| `controlPlane.autoscaling.enabled` | `false` | `true` | Enable HPA based on CPU/Memory |
| `scheduler.replicas` | `1` | `2` | Active/Standby with leader election |
| `postgresql.enabled` | `true` | `false` (use RDS/CloudSQL) | Use managed DB in production |
| `redis.architecture` | `standalone` | `replication` | Enable Sentinel/Cluster for HA |
| `ingress.enabled` | `false` | `true` | Expose via ALB / NGINX Ingress |
| `ingress.tls.enabled` | `false` | `true` | Enable cert-manager TLS certificates |
| `serviceMonitor.enabled` | `false` | `true` | Prometheus Operator scraping |

### CI/CD Pipeline

Our GitHub Actions pipeline executes on every pull request and push to `main`:

1. **Static Analysis:** `golangci-lint`, `eslint`, `tsc --noEmit`, `trivy` vulnerability scan.
2. **Unit & Integration Tests:** Parallel matrix across Go 1.23, Node 20/22, and Python 3.12.
3. **Build & Sign:** Multi-arch Docker images (`linux/amd64`, `linux/arm64`) signed with Cosign.
4. **Staging Deploy:** Automatic deployment to staging environment on merge to `main`.
5. **Canary Production Release:** Progressive traffic shifting (5% → 25% → 100%) monitored by automated error-budget checks.

---

## Security & Compliance

### Security Controls

- **Authentication & Authorization:**
  - Short-lived JWTs (RS256/EdDSA) with automatic key rotation via JWKS.
  - Fine-grained RBAC roles: `viewer`, `operator`, `developer`, `admin`, `owner`.
- **Data Protection:**
  - TLS 1.3 enforced for all external and inter-service gRPC traffic (mTLS via Istio/Linkerd).
  - Sensitive workflow inputs/outputs encrypted using AES-256-GCM before persistence.
- **Supply Chain Security:**
  - SBOM (Software Bill of Materials) generated on every release in SPDX format.
  - Automated Dependabot & Renovate PRs for dependency patching.

### RBAC Permission Matrix

| Action | `viewer` | `operator` | `developer` | `admin` |
| :--- | :---: | :---: | :---: | :---: |
| View workflows & runs | Yes | Yes | Yes | Yes |
| View step logs | Yes | Yes | Yes | Yes |
| Trigger / Cancel / Pause runs | No | Yes | Yes | Yes |
| Create / Update workflows | No | No | Yes | Yes |
| Replay runs with modified input | No | No | Yes | Yes |
| Manage API keys & webhooks | No | No | No | Yes |
| Manage namespace users & RBAC | No | No | No | Yes |

### Reporting Vulnerabilities

Please **do not** open public GitHub issues for security vulnerabilities. Email `security@aetherflow.io` with details, and we will acknowledge receipt within 24 hours.

---

## Performance Benchmarks

Benchmarks measured on a 3-node Kubernetes cluster (`c6i.2xlarge` nodes, PostgreSQL 16 `db.r6i.xlarge`, NATS JetStream 3-node cluster):

| Scenario | Concurrency | Throughput (tasks/sec) | p50 Latency | p95 Latency | p99 Latency |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **No-op 1-step DAG** | 100 | 14,200 | 4.1 ms | 9.8 ms | 18.4 ms |
| **5-step Linear DAG** | 250 | 8,650 | 12.3 ms | 28.5 ms | 49.2 ms |
| **50-node Fan-Out / Fan-In** | 500 | 4,120 | 31.0 ms | 74.2 ms | 118.0 ms |
| **Payload > 1MB (S3 Offload)** | 100 | 1,840 | 42.5 ms | 95.1 ms | 162.3 ms |

### Tuning Tips for High Throughput

1. **Increase DB Connection Pool:** Set `DB_MAX_OPEN_CONNS` to `(CPU_CORES * 2) + effective_spindle_count`.
2. **Batch Event Writes:** Enable `ENGINE_BATCH_FLUSH_INTERVAL=10ms` to coalesce state transitions.
3. **Offload Large Payloads:** Keep `S3_OFFLOAD_THRESHOLD_BYTES=262144` (256 KB) so PostgreSQL WAL stays lean.
4. **Tune Worker Prefetch:** Set `WORKER_PREFETCH_COUNT` to `2 * WORKER_CONCURRENCY` for network-bound tasks.

---

## Troubleshooting & FAQ

### Common Issues & Resolutions

| Symptom | Likely Cause | Diagnostic Command | Resolution |
| :--- | :--- | :--- | :--- |
| `connection refused` on port `8080` | Control plane failed to start | `docker compose logs control-plane` | Check `DATABASE_URL` and ensure Postgres is ready |
| Tasks stuck in `PENDING` | No active workers for queue | `aether workers list` | Start a worker subscribed to the matching queue name |
| `401 Unauthorized` on API | Clock skew or expired JWT | `date -u` | Sync system clock (NTP) or re-run `aether login` |
| High Postgres CPU usage | Missing partition or unindexed query | `EXPLAIN ANALYZE ...` | Run `make migrate-up` to ensure monthly partitions exist |
| WebSocket disconnects every 60s | Reverse proxy idle timeout | Check NGINX/ALB logs | Set `proxy_read_timeout 3600s` in ingress config |

### Frequently Asked Questions

<details>
<summary><strong>Q: Can I use AetherFlow without Kubernetes?</strong></summary>

Yes! AetherFlow runs smoothly on bare-metal VMs, Docker Compose, Nomad, or ECS. Kubernetes is only required if you want to use our official Helm chart and HPA autoscaling.
</details>

<details>
<summary><strong>Q: How does AetherFlow handle duplicate task deliveries?</strong></summary>

Every step execution carries a deterministic `idempotency_key` (`{run_id}:{step_id}:{attempt}`). Workers and downstream services can use this key to deduplicate side effects.
</details>

<details>
<summary><strong>Q: Is SQLite supported for production?</strong></summary>

SQLite is intended strictly for local development and unit testing (`aether dev`). For staging and production workloads, PostgreSQL 15+ is required.
</details>

<details>
<summary><strong>Q: How do I upgrade from v1.x to v2.x?</strong></summary>

Follow the [v2 Migration Guide](docs/migrations/v1-to-v2.md). Make sure to drain all active workers before running the `v2` database schema migrations.
</details>

---

## Roadmap

| Quarter | Milestone | Status | Details |
| :--- | :--- | :---: | :--- |
| **Q1 2026** | Multi-Region Active-Active | Completed | Cross-region state replication via Raft |
| **Q2 2026** | Rust Worker SDK GA | Completed | Zero-copy Protobuf worker runtime |
| **Q3 2026** | AI Agentic Workflow Nodes | In Progress | Native LLM tool-calling & human-in-the-loop approvals |
| **Q4 2026** | Visual No-Code DAG Builder | Planned | Drag-and-drop workflow composer in Web UI |
| **Q1 2027** | Serverless Edge Workers | Research | WebAssembly (Wasm) sandboxed task execution |

---

## Changelog

### v2.14.0 (2026-11-20)
- **Added:** Support for dynamic fan-out arrays up to 10,000 parallel branches.
- **Added:** OpenTelemetry baggage propagation across HTTP and gRPC worker boundaries.
- **Improved:** Reduced scheduler memory usage by 32% under heavy cron load.
- **Fixed:** Race condition when cancelling a run simultaneously with step completion.

### v2.13.0 (2026-10-08)
- **Added:** Dark mode & keyboard shortcuts (`Cmd+K` command palette) in Web Dashboard.
- **Added:** Prometheus histogram metrics for queue wait time.
- **Fixed:** Pagination cursor bug in `GET /api/v1/runs`.

### v2.12.0 (2026-08-29)
- **Added:** SAML 2.0 group-to-namespace role mapping.
- **Deprecated:** Legacy v1 YAML schema (`apiVersion: aether/v1alpha1`).

---

## Contributing

We welcome contributions of all sizes—bug fixes, documentation improvements, SDK enhancements, and new features!

### Contribution Workflow

1. **Fork** the repository on GitHub.
2. **Create** a feature branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. **Write** your code along with unit/integration tests.
4. **Verify** everything passes locally:
   ```bash
   make lint test
   ```
5. **Commit** using [Conventional Commits](https://www.conventionalcommits.org/):
   ```bash
   git commit -m "feat(scheduler): add jitter to exponential backoff"
   ```
6. **Push** your branch and open a **Pull Request** against `main`.

### Code of Conduct

All contributors are expected to abide by our [Code of Conduct](CODE_OF_CONDUCT.md). Please treat fellow community members with respect and empathy.

---

## License & Acknowledgments

- **License:** Distributed under the **MIT License**. See [LICENSE](LICENSE) for more information.
- **Acknowledgments:**
  - Inspired by Temporal, Airflow, Prefect, and Dagster.
  - Built with open-source tooling from the CNCF ecosystem.
  - Special thanks to all 140+ community contributors who helped shape AetherFlow.

---

<!-- Appendix Section: Extended Reference Tables for Demo Completeness -->

## Appendix A: Supported Workflow Step Types

| Step Type | Identifier | Description | Timeout Default | Retryable |
| :--- | :--- | :--- | :---: | :---: |
| **Worker Task** | `task` | Executes a registered handler on a worker | `5m` | Yes |
| **HTTP Webhook** | `http` | Calls an external REST/GraphQL endpoint | `30s` | Yes |
| **Wait / Sleep** | `wait` | Pauses execution for duration or until timestamp | `N/A` | No |
| **Human Approval** | `approval` | Suspends run until approved via UI or API | `7d` | No |
| **Sub-Workflow** | `subflow` | Invokes another workflow synchronously/async | `1h` | Yes |
| **Parallel Group** | `parallel` | Executes child branches concurrently | `1h` | Configurable |
| **Switch / Branch** | `switch` | Evaluates CEL expressions to pick next step | `1s` | No |
| **Map / ForEach** | `map` | Iterates over an input array with concurrency cap | `2h` | Yes |

## Appendix B: Sample Declarative Workflow (`workflow.yaml`)

```yaml
apiVersion: aether/v2
kind: Workflow
metadata:
  name: order-fulfillment-saga
  namespace: ecommerce-prod
  labels:
    team: checkout
    tier: critical
spec:
  triggers:
    - type: webhook
      path: /hooks/orders/created
    - type: cron
      schedule: "*/15 * * * *"
      timezone: "UTC"
  defaults:
    retry:
      maxAttempts: 3
      initialInterval: 2s
      backoffCoefficient: 2.0
      maxInterval: 60s
  steps:
    - id: validate-inventory
      type: task
      handler: inventory.reserve
      timeout: 15s

    - id: charge-payment
      type: task
      dependsOn: [validate-inventory]
      handler: billing.charge
      timeout: 30s
      onFailure:
        compensate: inventory.release

    - id: notify-warehouse
      type: parallel
      dependsOn: [charge-payment]
      branches:
        - id: create-shipment
          type: task
          handler: shipping.createLabel
        - id: send-receipt
          type: http
          url: "https://mailer.internal/api/send"
          method: POST

    - id: finalize-order
      type: task
      dependsOn: [notify-warehouse]
      handler: orders.markFulfilled
```

## Appendix C: Detailed Metric Reference

| Metric Name | Type | Labels | Description |
| :--- | :--- | :--- | :--- |
| `aether_workflow_runs_total` | Counter | `namespace`, `workflow`, `status` | Total workflow runs completed by final status |
| `aether_workflow_duration_seconds` | Histogram | `namespace`, `workflow` | End-to-end duration of workflow runs |
| `aether_step_executions_total` | Counter | `workflow`, `step`, `status` | Total step attempts executed |
| `aether_step_queue_wait_seconds` | Histogram | `queue` | Time spent waiting in NATS before worker pickup |
| `aether_active_workers` | Gauge | `queue`, `sdk_lang` | Currently connected and heartbeating workers |
| `aether_scheduler_lag_seconds` | Gauge | `partition` | Delay between scheduled fire time and dispatch |
| `aether_db_pool_connections` | Gauge | `state` (`in_use`, `idle`) | PostgreSQL connection pool utilization |
| `aether_http_requests_total` | Counter | `method`, `route`, `code` | Control plane HTTP request counts |

## Appendix D: Keyboard Shortcuts (Web Dashboard)

| Shortcut (macOS) | Shortcut (Windows/Linux) | Action |
| :--- | :--- | :--- |
| `Cmd + K` | `Ctrl + K` | Open global command palette |
| `Cmd + Enter` | `Ctrl + Enter` | Trigger workflow run from editor |
| `G` then `W` | `G` then `W` | Navigate to Workflows list |
| `G` then `R` | `G` then `R` | Navigate to Runs list |
| `G` then `K` | `G` then `K` | Navigate to Workers & Queues |
| `F` | `F` | Fit DAG graph to viewport |
| `L` | `L` | Toggle live log drawer |
| `?` | `?` | Show keyboard shortcuts modal |

## Appendix E: Port Allocation Summary

| Port | Protocol | Service | Exposed Externally? |
| :---: | :--- | :--- | :---: |
| `3000` | HTTP | Web Dashboard (Vite / Nginx) | Yes |
| `3001` | HTTP | Grafana UI | Optional (Dev/Admin) |
| `4222` | TCP | NATS Client Connections | Internal Only |
| `4317` | gRPC | OpenTelemetry Collector | Internal Only |
| `5432` | TCP | PostgreSQL Database | Internal Only |
| `6379` | TCP | Redis Cache & Locks | Internal Only |
| `8025` | HTTP | MailHog Web UI | Dev Only |
| `8080` | HTTP | Control Plane REST & WS API | Yes |
| `9000` | HTTP | MinIO S3 API | Internal Only |
| `9001` | HTTP | MinIO Admin Console | Dev Only |
| `9090` | gRPC / HTTP | Control Plane gRPC / Prometheus | Internal Only |

---

## Appendix F: SDK Quick Examples

### TypeScript Worker SDK

```typescript
import { AetherWorker } from "@aetherflow/sdk";

const worker = new AetherWorker({
  endpoint: process.env.AETHER_GRPC_URL ?? "localhost:9090",
  queue: "ecommerce-default",
  concurrency: 20,
});

worker.register("inventory.reserve", async (ctx) => {
  const { orderId, items } = ctx.input<{ orderId: string; items: string[] }>();
  ctx.logger.info("Reserving inventory", { orderId, count: items.length });

  return {
    reservationId: `res_${orderId}`,
    expiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
  };
});

await worker.start();
```

### Go Worker SDK

```go
package main

import (
	"context"
	"log"

	"github.com/example/aetherflow/packages/sdk-go/worker"
)

type ChargeInput struct {
	OrderID string `json:"orderId"`
	Amount  int64  `json:"amount"`
}

func main() {
	w, err := worker.New(worker.Config{
		Endpoint:    "localhost:9090",
		Queue:       "ecommerce-default",
		Concurrency: 32,
	})
	if err != nil {
		log.Fatal(err)
	}

	w.Register("billing.charge", func(ctx worker.Context, in ChargeInput) (map[string]any, error) {
		ctx.Logger().Info("Charging order", "orderId", in.OrderID, "amount", in.Amount)
		return map[string]any{"transactionId": "txn_98765", "status": "CAPTURED"}, nil
	})

	log.Fatal(w.Start(context.Background()))
}
```

### Python Worker SDK

```python
import asyncio
from aetherflow import AetherWorker, TaskContext

worker = AetherWorker(
    endpoint="localhost:9090",
    queue="ml-inference",
    concurrency=8,
)

@worker.task("ml.embed_documents")
async def embed_documents(ctx: TaskContext, payload: dict) -> dict:
    docs = payload.get("documents", [])
    ctx.logger.info(f"Generating embeddings for {len(docs)} documents")
    return {"embedded_count": len(docs), "model": "text-embedding-3-large"}

if __name__ == "__main__":
    asyncio.run(worker.start())
```

---

## Appendix G: Extended Operational Runbook & Checklists

### Pre-Deployment Checklist

- [ ] Verify database backups are enabled and point-in-time recovery (PITR) is tested.
- [ ] Confirm `JWT_SECRET` is rotated and stored in AWS Secrets Manager / HashiCorp Vault.
- [ ] Validate `values-production.yaml` resource requests and limits.
- [ ] Run `helm diff upgrade` to inspect manifest changes before applying.
- [ ] Confirm Prometheus alerts and PagerDuty/Slack webhooks are active.
- [ ] Verify TLS certificates have > 30 days remaining validity.
- [ ] Perform dry-run smoke test in staging with identical Helm chart version.

### Incident Response Triage Steps

1. **Assess Blast Radius:**
   - Check Grafana `AetherFlow / System Overview` dashboard.
   - Identify whether the issue is isolated to one namespace, one worker queue, or global.
2. **Inspect Control Plane & Scheduler Health:**
   - Run `kubectl get pods -n aetherflow` and check for `CrashLoopBackOff` or OOMKills.
   - Check `aether_scheduler_lag_seconds` for scheduling delays.
3. **Check Downstream Dependencies:**
   - Verify PostgreSQL connection saturation (`aether_db_pool_connections`).
   - Verify NATS JetStream stream consumers and disk usage.
4. **Mitigate:**
   - Scale worker deployments if queue depth is growing (`kubectl scale deployment/worker --replicas=10`).
   - Pause noisy non-critical workflows via `POST /api/v1/workflows/:id/pause` if DB is overloaded.
5. **Post-Incident:**
   - Replay affected workflow runs from their last healthy checkpoint.
   - Document root cause and action items in the team postmortem template.

---

## Appendix H: Glossary of Terms

| Term | Definition |
| :--- | :--- |
| **DAG** | Directed Acyclic Graph; a set of steps with dependencies and no circular loops. |
| **Control Plane** | The central API, validation, and coordination service managing workflow metadata. |
| **Worker** | A stateless process that polls task queues and executes user-defined step handlers. |
| **Idempotency Key** | A unique token ensuring repeated requests or retries produce the same result once. |
| **Lease** | A time-bound lock held by a worker on a task, renewed via periodic heartbeats. |
| **Dead-Letter Queue (DLQ)** | A queue holding tasks that exhausted all retry attempts for manual inspection. |
| **Checkpoint** | A persisted snapshot of step outputs enabling deterministic workflow replay. |
| **Namespace** | A logical tenant boundary isolating workflows, secrets, workers, and RBAC policies. |
| **Fan-Out / Fan-In** | Splitting work into parallel branches and synchronizing before continuing. |
| **Saga Pattern** | Managing distributed transactions with compensating actions on failure. |

---

## Appendix I: Supported Cloud Providers & Integrations

| Category | Supported Integrations | Status |
| :--- | :--- | :---: |
| **Cloud Platforms** | AWS (EKS, RDS, S3), GCP (GKE, Cloud SQL, GCS), Azure (AKS) | GA |
| **Identity Providers** | Okta, Auth0, Keycloak, Google Workspace, Azure AD / Entra ID | GA |
| **Secret Managers** | HashiCorp Vault, AWS Secrets Manager, GCP Secret Manager | GA |
| **Observability** | Prometheus, Grafana, Datadog, Honeycomb, Jaeger, Loki | GA |
| **Notifications** | Slack, PagerDuty, Microsoft Teams, Discord, Email (SMTP) | GA |
| **Data Warehouses** | Snowflake, BigQuery, Redshift, Databricks, ClickHouse | Beta |

---

*Generated as a comprehensive demo `README.md` for `r:\Testing\README.md`.*
