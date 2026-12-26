import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import express from 'express';
import { PORT, RESOURCES, UPSTREAM_BASE_URL } from './config.js';
import { fetchResource } from './jsonplaceholder.service.js';

const app = express();
const startedAt = Date.now();

app.disable('x-powered-by');
app.use(express.json());

const endpoints = [
  { method: 'GET', path: '/users', description: 'Public users from JSONPlaceholder' },
  { method: 'GET', path: '/posts', description: 'Public posts from JSONPlaceholder' },
  { method: 'GET', path: '/comments', description: 'Public comments from JSONPlaceholder' },
  { method: 'GET', path: '/todos', description: 'Public todos from JSONPlaceholder' },
  { method: 'GET', path: '/healthz', description: 'Service health check' },
];

app.get('/', (_req, res) => {
  res.json({
    name: 'express-jsonplaceholder',
    version: '1.0.0',
    description: 'A public read-only API proxy for JSONPlaceholder data',
    upstream: UPSTREAM_BASE_URL,
    endpoints,
    notes: 'Each resource supports optional query filters (e.g. ?_limit=5, ?userId=1) and /:id lookups.',
  });
});

app.get('/healthz', (_req, res) => {
  res.json({
    status: 'ok',
    uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
    timestamp: new Date().toISOString(),
    upstream: UPSTREAM_BASE_URL,
  });
});

for (const resource of RESOURCES) {
  app.get(`/${resource}`, async (req, res, next) => {
    try {
      const data = await fetchResource(resource, { query: req.query });
      res.json({ resource, count: Array.isArray(data) ? data.length : 1, data });
    } catch (error) {
      next(error);
    }
  });

  app.get(`/${resource}/:id`, async (req, res, next) => {
    try {
      const data = await fetchResource(resource, { id: req.params.id });
      res.json({ resource, id: req.params.id, data });
    } catch (error) {
      next(error);
    }
  });
}

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found', endpoints: endpoints.map((e) => e.path) });
});

app.use((error, _req, res, _next) => {
  const status = error.statusCode || 500;
  res.status(status).json({ error: error.message || 'Internal server error' });
});

const isMain =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  app.listen(PORT, () => {
    console.log(`express-jsonplaceholder listening on http://localhost:${PORT}`);
  });
}

export default app;
