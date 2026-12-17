export function parseNumber(value: unknown, fallback: number): number {
  if (Array.isArray(value)) return parseNumber(value[0], fallback);
  if (typeof value === 'string') {
    const parsed = Number(value);
    if (Number.isFinite(parsed) && parsed >= 0) return Math.floor(parsed);
  }
  return fallback;
}

export function jsonResource(uri: URL, payload: object) {
  return {
    contents: [
      {
        uri: uri.toString(),
        mimeType: 'application/json',
        text: JSON.stringify(payload, null, 2),
      },
    ],
  };
}
