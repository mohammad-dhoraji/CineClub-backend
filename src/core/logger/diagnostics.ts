import type { IncomingHttpHeaders } from 'http';

const SAFE_HEADER_NAMES = [
  'accept',
  'content-type',
  'host',
  'origin',
  'referer',
  'user-agent',
  'x-forwarded-for',
  'x-forwarded-proto',
  'x-request-id',
] as const;

type SafeHeaderName = (typeof SAFE_HEADER_NAMES)[number];

export function pickSafeHeaders(headers: IncomingHttpHeaders): Partial<Record<SafeHeaderName, string>> {
  return SAFE_HEADER_NAMES.reduce<Partial<Record<SafeHeaderName, string>>>((acc, headerName) => {
    const value = headers[headerName];

    if (typeof value === 'string' && value.length > 0) {
      acc[headerName] = value;
    }

    return acc;
  }, {});
}

export function summarizePayload(payload: unknown) {
  if (Array.isArray(payload)) {
    return {
      kind: 'array',
      length: payload.length,
    };
  }

  if (payload && typeof payload === 'object') {
    return {
      kind: 'object',
      keys: Object.keys(payload as Record<string, unknown>).slice(0, 10),
    };
  }

  return {
    kind: typeof payload,
    value: payload ?? null,
  };
}

export function summarizeError(error: unknown) {
  if (!(error instanceof Error)) {
    return {
      name: typeof error,
      message: String(error),
      origin: null,
    };
  }

  const stackLines = error.stack?.split('\n').map((line) => line.trim()) ?? [];
  const origin =
    stackLines.find((line) => line.startsWith('at ') && !line.includes('node_modules')) ??
    stackLines[1] ??
    null;

  return {
    name: error.name,
    message: error.message,
    origin,
    stack: error.stack,
  };
}

export function summarizeAuthorizationHeader(authHeader: string | undefined) {
  if (!authHeader) {
    return {
      present: false,
      scheme: null,
      tokenLength: 0,
    };
  }

  const [scheme, token = ''] = authHeader.split(' ');

  return {
    present: true,
    scheme: scheme || null,
    tokenLength: token.length,
  };
}

export function buildRedactedUrl(
  baseUrl: string | undefined,
  path: string | undefined,
  params?: Record<string, unknown>,
) {
  const resolved = new URL(path ?? '', baseUrl);

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item) => resolved.searchParams.append(key, String(item)));
      return;
    }

    resolved.searchParams.set(key, String(value));
  });

  if (resolved.searchParams.has('api_key')) {
    resolved.searchParams.set('api_key', '[REDACTED]');
  }

  return resolved.toString();
}
