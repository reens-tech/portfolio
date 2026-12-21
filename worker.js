function unauthorized() {
  return new Response("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Gadgets"',
      "Cache-Control": "no-store",
    },
  });
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== "/gadgets.html") {
      return env.ASSETS.fetch(request);
    }

    const authorization = request.headers.get("Authorization");
    if (!authorization?.startsWith("Basic ")) return unauthorized();

    let credentials;
    try {
      credentials = atob(authorization.slice(6));
    } catch {
      return unauthorized();
    }

    const colon = credentials.indexOf(":");
    if (
      colon < 0 ||
      credentials.slice(0, colon) !== env.GADGETS_USERNAME ||
      credentials.slice(colon + 1) !== env.GADGETS_PASSWORD
    ) {
      return unauthorized();
    }

    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    headers.set("Cache-Control", "private, no-store");
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
