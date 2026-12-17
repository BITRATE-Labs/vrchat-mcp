import { CookieJar } from 'tough-cookie';

export const cookieUrl = 'https://api.vrchat.cloud';

export function buildJar(): CookieJar {
  const jar = new CookieJar();
  jar.setCookieSync('auth=token; Domain=vrchat.cloud; Path=/', cookieUrl);
  return jar;
}

export function saveCookieEnvironment() {
  const prevStore = process.env.VRCHAT_MCP_COOKIE_STORE;
  const prevFile = process.env.VRCHAT_MCP_COOKIE_FILE;
  return () => {
    if (prevStore === undefined) {
      delete process.env.VRCHAT_MCP_COOKIE_STORE;
    } else {
      process.env.VRCHAT_MCP_COOKIE_STORE = prevStore;
    }
    if (prevFile === undefined) {
      delete process.env.VRCHAT_MCP_COOKIE_FILE;
    } else {
      process.env.VRCHAT_MCP_COOKIE_FILE = prevFile;
    }
  };
}
