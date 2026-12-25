import app from "./index";
import { ASSETS, readAsset } from "./local";

// Cloudflare handles these paths before Hono; mirror that in the Bun container.
app.get("/:icon{[a-z0-9-]+\\.svg}", async c => {
  const response = await readAsset(c.req.param("icon"));
  if (!response.ok) return c.notFound();
  response.headers.set("Cache-Control", "public, max-age=86400");
  return response;
});


Bun.serve({
  port: process.env.PORT || 8080,
  fetch: request => app.fetch(request, { ASSETS }),
});
