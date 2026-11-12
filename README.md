# Node.js Expense API — Docker & MongoDB

A Node.js expense-management API that stores expense records in MongoDB. The project began as a small Node.js HTTP service using Mongoose and was later containerized with Docker and Docker Compose.

This README covers only the Node.js application, MongoDB, and Docker setup.

## Overview

- Node.js application exposing REST endpoints for expense operations.
- MongoDB database named `expenseDB`.
- Mongoose for MongoDB connectivity and schema/model handling.
- Dockerfile to build the application image.
- Docker Compose to run the API and MongoDB together.
- A named Docker volume to persist MongoDB data.
- Docker networking so the API can connect to MongoDB by its Compose service name.

## Requirements

### Local development

- Node.js
- npm
- MongoDB, if running the application directly on the host

### Docker development

- Docker Desktop or Docker Engine
- Docker Compose plugin

## Run the application locally

Install the dependencies:

```bash
npm install
```

Start the application in watch mode:

```bash
npm run nodeserver
```

The application listens at:

```text
http://localhost:3000
```

The original local configuration connects to MongoDB at:

```text
mongodb://localhost:27017/expenseDB
```

The application uses the `expenseDB` database. Mongoose creates the `expense` collection when required by the application.

## API endpoints

An expense contains a `name` (string) and an `amount` (number).

| Method   | Path            | Description                                                        |
| -------- | --------------- | ------------------------------------------------------------------ |
| `GET`    | `/expenses`     | Return all expenses                                                |
| `GET`    | `/expenses/:id` | Return an expense by MongoDB ID                                    |
| `POST`   | `/expenses`     | Create an expense from the JSON request body                       |
| `PUT`    | `/expenses`     | Update the amount for the first expense matching the supplied name |
| `DELETE` | `/expenses/:id` | Delete an expense by MongoDB ID                                    |

### API examples

Create an expense:

```bash
curl -X POST http://localhost:3000/expenses \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Groceries\",\"amount\":42.50}"
```

List expenses:

```bash
curl http://localhost:3000/expenses
```

Get one expense (replace `EXPENSE_ID` with its MongoDB ID):

```bash
curl http://localhost:3000/expenses/EXPENSE_ID
```

Update an expense by name:

```bash
curl -X PUT http://localhost:3000/expenses \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Groceries\",\"amount\":48}"
```

Delete an expense (replace `EXPENSE_ID` with its MongoDB ID):

```bash
curl -X DELETE http://localhost:3000/expenses/EXPENSE_ID
```

The original server also provides a welcome page at `GET /`. The `/about`, `/contact`, and `/services` routes read HTML files from the `pages` directory.

## Docker Compose architecture

Docker Compose runs the application and MongoDB as separate services on the same Compose network.

| Service | Image/build                       | Purpose             |
| ------- | --------------------------------- | ------------------- |
| `api`   | Built from the project Dockerfile | Node.js Expense API |
| `mongo` | `mongo:8`                         | MongoDB database    |

The API uses the MongoDB service name `mongo` to connect to the database from inside the Compose network.

## MongoDB configuration in Docker

The Compose configuration described by this project uses:

- MongoDB image: `mongo:8`
- Container name: `expense-mongo`
- Database: `expenseDB`
- Named volume: `mongo-data`
- Host port mapping: `127.0.0.1:27018:27017`
- Healthcheck: `mongosh` ping

### MongoDB connection strings

**From the API container:**

```text
mongodb://mongo:27017/expenseDB
```

**From a tool running on the host, such as MongoDB Compass:**

```text
mongodb://127.0.0.1:27018/expenseDB
```

The distinction is important:

- `mongo:27017` is the MongoDB service address and port inside the Docker Compose network.
- `127.0.0.1:27018` is the host-side address used to access the containerized MongoDB from the computer.

The host port `27018` is mapped to MongoDB's container port `27017`.

## Start and manage containers

Build the application image and start the services in the background:

```bash
docker compose up -d --build
```

List running services:

```bash
docker compose ps
```

View API logs:

```bash
docker compose logs -f api
```

View MongoDB logs:

```bash
docker compose logs -f mongo
```

Stop and remove the containers and Compose network:

```bash
docker compose down
```

Start the services again:

```bash
docker compose up -d
```

## MongoDB data persistence

The MongoDB service uses the named volume `mongo-data` mounted at MongoDB's data directory (`/data/db`).

A named volume stores database files outside the lifecycle of an individual container. This means removing and recreating the MongoDB container does not, by itself, remove the data stored in that volume.

Be careful with:

```bash
docker compose down -v
```

The `-v` option removes Compose-managed volumes as well as the containers and network. Removing the MongoDB volume can delete the persisted database data.

## MongoDB backup and restore

The project used MongoDB backup and restore utilities to move existing local database data into the Dockerized MongoDB instance.

An example restore command for a MongoDB instance exposed on host port `27018` is:

```bash
mongorestore --uri="mongodb://127.0.0.1:27018/expenseDB" \
  --db=expenseDB ".\mongo-backup\expenseDB"
```

Use the actual backup directory and target database for your environment. Confirm the target connection string before restoring so that data is not restored into the wrong MongoDB instance.

## Key concepts covered

### Node.js and MongoDB

- Creating REST endpoints for CRUD operations.
- Connecting Node.js to MongoDB using Mongoose.
- Defining and using a Mongoose model/schema.
- Using MongoDB database and collection names.

### Docker

- Building an application image from a Dockerfile.
- Running application and database containers.
- Publishing container ports to the host.
- Using Docker Compose to manage multiple services.
- Connecting containers through a Compose network and service-name DNS.
- Passing configuration through environment variables.
- Persisting database files with named volumes.
- Using healthchecks and service dependencies.
- Inspecting container status and logs.
- Starting, stopping, and recreating services.

## Original project files

The initial service structure included:

- `nodeserver.js` — Node.js HTTP server and route handlers.
- `expensemodel.js` — Mongoose connection and expense schema.
- `package.json` — package metadata, dependencies, and npm scripts.
- `pages/` — HTML files used by the `/about`, `/contact`, and `/services` routes.

The Dockerized application may contain additional configuration files, including a `Dockerfile` and `docker-compose.yml`. Refer to the current branch's source tree for the exact file names and structure.
