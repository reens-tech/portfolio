function unauthorized() {
  return new Response("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Gadgets"',
      "Cache-Control": "no-store",
    },
  });
}

export async function onRequest({ request, env, next }) {
  if (new URL(request.url).pathname !== "/gadgets.html") {
    return next();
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

  return next();
}
