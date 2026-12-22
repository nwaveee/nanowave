const configuredUrl = process.env.SITE_URL ? new URL(process.env.SITE_URL) : null;
if (configuredUrl) {
  const { protocol, username, password, pathname, search, hash } = configuredUrl;
  if (protocol !== 'https:' || username || password || search || hash
    || !/^\/(?:[a-zA-Z0-9._~-]+(?:\/[a-zA-Z0-9._~-]+)*\/?)?$/.test(pathname)) {
    throw new Error('SITE_URL must be an HTTPS site URL without credentials, a query, or a fragment.');
  }
}

export const basePath = configuredUrl?.pathname.replace(/\/$/, '') ?? '';
export const siteUrl = configuredUrl ? configuredUrl.origin + basePath : '';
export const sitePath = path => path.startsWith('/') ? basePath + path : path;
