// Cloudflare Worker in front of the static site in dist/.
// Its one job: send http:// and the bare domain to https://www (the canonical
// address, as on the old GitHub Pages site). Everything else is served
// straight from the assets.

const CANONICAL_HOST = 'www.stevensawtelle.com';
const REDIRECT_HOSTS = new Set(['stevensawtelle.com']);

export default {
  /**
   * @param {Request} request
   * @param {{ ASSETS: { fetch: (request: Request) => Promise<Response> } }} env
   */
  async fetch(request, env) {
    const url = new URL(request.url);
    const isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    if (REDIRECT_HOSTS.has(url.hostname) || (url.protocol === 'http:' && !isLocal)) {
      if (REDIRECT_HOSTS.has(url.hostname)) url.hostname = CANONICAL_HOST;
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
