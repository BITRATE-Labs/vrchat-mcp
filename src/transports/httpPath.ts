export function isAllowedHttpPath(path: string): boolean {
  return (
    path.length >= 2 &&
    path.length <= 128 &&
    /^\/[A-Za-z0-9._~/-]*$/.test(path) &&
    !/^\/healthz\/?$/i.test(path)
  );
}
