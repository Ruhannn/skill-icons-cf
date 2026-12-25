import { Hono } from "hono";
import { loadIcons, resolveIcons, type Assets } from "./icons";
import { render } from "./svg";

type Bindings = { ASSETS: Assets; CF_VERSION_METADATA?: { id: string } };

declare const caches: {
  default: {
    match(key: string): Promise<Response | undefined>;
    put(key: string, response: Response): Promise<void>;
  }
};

const app = new Hono<{ Bindings: Bindings }>({ strict: false });

app.get("/", c => c.redirect("https://github.com/Ruhannn/skill-icons-cf#usage"));

app.get("/api/icons", async c => {
  const { i, theme, perline, titles, align } = c.req.query();
  if (!i) {
    return c.text("You didn't specify any icons!", 400)
  }

  const mode = theme || "dark";
  if (mode !== "dark" && mode !== "light") {
    return c.text("Theme must be either 'light' or 'dark'", 400);
  }

  const columns = Number(perline || 15);
  if ((perline && !/^\+?\d+$/.test(perline)) || columns < 1 || columns > 50) {
    return c.text("Icons per line must be a number between 1 and 50", 400);
  }

  const names = resolveIcons(i, mode);

  const alignment = align === "center" || align === "right" ? align : "left";
  const showTitles = Boolean(titles);

  const version = c.env.CF_VERSION_METADATA?.id;

  const key = version && c.req.method === "GET"
    ? `${new URL(c.req.url).origin}/_grid/${version}/${mode}/${alignment}/${columns}/${Number(showTitles)}/${i === "all" ? "all" : names.join(",")}`
    : undefined;

  if (key) {
    const hit = await caches.default.match(key).catch(error => console.warn("Grid cache read failed", error));
    if (hit) return hit;
  }

  const icons = await loadIcons(c.env.ASSETS, names, mode);
  // Count repeated artwork before starting the response.
  let size = 0;

  for (const name of names) {
    size += icons[name]?.length ?? 0;
    if (size > 25 * 1024 * 1024) return c.text("Icon grid too large", 413);
  }

  const body = render(names, icons, columns, alignment, showTitles);
  const response = new Response(body, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400, s-maxage=604800",
    }
  });

  if (key) {
    const stored = response.clone();
    stored.headers.set("X-Icon-Cache", "HIT");
    response.headers.set("X-Icon-Cache", "MISS");
    c.executionCtx.waitUntil(caches.default.put(key, stored).catch(error => {
      console.warn("Grid cache write failed", error);
    }));
  }

  return response;
});

export default app;
