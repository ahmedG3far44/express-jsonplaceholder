# Express JSONPlaceholder API

A small **Express 5** REST API that serves public [JSONPlaceholder](https://jsonplaceholder.typicode.com) data through a consistent, documented interface.

## Requirements

- Node.js >= 20 (uses the built-in `fetch` API)

## Environment Variables

Copy the committed `.env.example` file to `.env` to configure the server locally:

```bash
cp .env.example .env
# PowerShell: Copy-Item .env.example .env
```

`.env` is listed in `.gitignore` and is never committed; only `.env.example` is tracked.

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | Port the Express server listens on |
| `JSONPLACEHOLDER_BASE_URL` | `https://jsonplaceholder.typicode.com` | Upstream JSONPlaceholder host (can point to a local mock) |

Values are loaded automatically via `dotenv/config` in `src/server.js`.

## Getting Started

```bash
npm install
cp .env.example .env
npm start
```

The server listens on `http://localhost:3000` by default. Use `npm run dev` to restart automatically on file changes.

## Routes

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/` | API index with endpoint directory and upstream URL |
| `GET` | `/users` | All public users |
| `GET` | `/posts` | All public posts |
| `GET` | `/comments` | All public comments |
| `GET` | `/todos` | All public todos |
| `GET` | `/healthz` | Health check with uptime and timestamp |

Each resource also supports `/:id` (for example `/posts/1`) and allowlisted JSONPlaceholder query parameters such as `?userId=1&_limit=5`. Responses wrap the upstream payload as `{ resource, count, data }` (or `{ resource, id, data }` for single-item lookups).

## Examples

```bash
curl http://localhost:3000/
curl http://localhost:3000/users?_limit=3
curl http://localhost:3000/posts/1
curl http://localhost:3000/comments?postId=1
curl http://localhost:3000/todos?completed=true
curl http://localhost:3000/healthz
```

## Project Structure

```text
src/
  config.js                   # Port, upstream URL, resource and query allowlists
  jsonplaceholder.service.js  # Upstream fetch logic and error handling
  server.js                   # Express app, routes, 404 and error middleware
```

For the same API implemented with NestJS, see `../nestjs-jsonplaceholder`.
