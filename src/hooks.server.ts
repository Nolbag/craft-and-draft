import { dev } from "$app/env";
import type { Handle } from "@sveltejs/kit/hooks";

/** Lets Netlify's CDN answer most visits, so FPL sees a request or two a minute at most. */
export const handle: Handle = async ({ event, resolve }) => {
  const response = await resolve(event);
  if (!dev && event.request.method === "GET" && event.route.id && response.ok) {
    response.headers.set("cache-control", "public, max-age=0, must-revalidate");
    response.headers.set(
      "netlify-cdn-cache-control",
      "public, durable, s-maxage=30, stale-while-revalidate=120"
    );
  }
  return response;
};
