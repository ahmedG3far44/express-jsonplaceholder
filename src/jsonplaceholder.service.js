import { ALLOWED_QUERY_KEYS, RESOURCES, UPSTREAM_BASE_URL } from './config.js';

export class UpstreamError extends Error {
  constructor(message, statusCode = 502, details = undefined) {
    super(message);
    this.name = 'UpstreamError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function buildUpstreamUrl(resource, id, query = {}) {
  if (!RESOURCES.includes(resource)) {
    throw new UpstreamError(`Unknown resource: ${resource}`, 400);
  }

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (ALLOWED_QUERY_KEYS.has(key) && typeof value === 'string') {
      params.set(key, value);
    }
  }

  const path = id === undefined ? resource : `${resource}/${id}`;
  const search = params.toString();
  return `${UPSTREAM_BASE_URL}/${path}${search ? `?${search}` : ''}`;
}

export async function fetchResource(resource, { id, query } = {}) {
  if (id !== undefined && !/^\d+$/.test(String(id))) {
    throw new UpstreamError('Resource id must be a positive integer', 400);
  }

  const url = buildUpstreamUrl(resource, id, query);

  let response;
  try {
    response = await fetch(url, { headers: { Accept: 'application/json' } });
  } catch (error) {
    throw new UpstreamError('Could not reach JSONPlaceholder upstream', 503, error.message);
  }

  if (!response.ok) {
    throw new UpstreamError(
      `JSONPlaceholder returned ${response.status}`,
      response.status === 404 ? 404 : 502,
    );
  }

  return response.json();
}
