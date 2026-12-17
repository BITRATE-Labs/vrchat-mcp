import type { IncomingMessage, ServerResponse } from 'node:http';

export type ResponseCarrier = ServerResponse & {
  __mockPayload?: unknown;
  __mockStatus?: number;
};

export function readBody(req: IncomingMessage): Promise<unknown> {
  if (!req.method || ['GET', 'HEAD'].includes(req.method)) {
    return Promise.resolve(undefined);
  }
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => {
      const safeChunk = chunk as unknown;
      const buffer = Buffer.isBuffer(safeChunk)
        ? safeChunk
        : Buffer.from(typeof safeChunk === 'string' ? safeChunk : String(safeChunk));
      chunks.push(buffer);
    });
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve(undefined);
        return;
      }
      const text = Buffer.concat(chunks).toString('utf8');
      const contentType = req.headers['content-type'] ?? '';
      if (contentType.includes('application/json')) {
        try {
          resolve(JSON.parse(text));
        } catch {
          resolve(text);
        }
        return;
      }
      resolve(text);
    });
    req.on('error', reject);
  });
}

export function normalizeHeaders(
  headers: IncomingMessage['headers']
): Record<string, string | string[]> {
  const result: Record<string, string | string[]> = {};
  for (const [key, value] of Object.entries(headers)) {
    if (value !== undefined) result[key] = value;
  }
  return result;
}

export function sendJson(res: ServerResponse, status: number, payload: unknown) {
  const carrier = res as ResponseCarrier;
  carrier.__mockPayload = payload;
  carrier.__mockStatus = status;
  res.statusCode = status;
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify(payload));
}

function buildError(status: number, message: string) {
  return { error: { message, status_code: status } };
}

export function sendError(res: ServerResponse, status: number, message: string, details?: unknown) {
  const base = buildError(status, message);
  const payload = details === undefined ? base : { ...base, details };
  sendJson(res, status, payload);
}
