import { expect, test } from "bun:test";
import app from "../src";
import { ASSETS } from "../src/local";
import { ids } from "../scripts/catalog";

const request = (query: string) => app.request(`/api/icons?${query}`, {}, { ASSETS });

test("aliases and defaults produce the original SVGs in order", async () => {
  const result = await request("i=js,py,cf,notepad%2B%2B");
  expect(result.status).toBe(200);
  expect(result.headers.get("content-type")).toBe("image/svg+xml");
  expect(result.headers.get("cache-control")).toContain("public, max-age=86400");
  const body = await result.text();
  expect(body).toContain('width="216" height="48" viewBox="0 0 1156 256"');
  expect(body).not.toContain("<title>");
  let position = -1;
  for (const name of ["javascript", "python-dark", "cloudflare-dark", "notepadpp-dark"]) {
    const next = body.indexOf(await Bun.file(`assets/${name}.svg`).text());
    expect(next).toBeGreaterThan(position);
    position = next;
  }
});

test("unknown names leave blank slots and repeated icons keep their positions", async () => {
  const body = await (await request("i=ts,__proto__,ts&perline=2&titles=true&align=right")).text();
  expect(body).toContain('width="calc(200% - 104px)" height="104" viewBox="0 0 556 556"');
  expect(body).toMatch(/translate\(300, 0\)">\s*<title><\/title>\s*<\/g>/);
  expect(body).toMatch(/translate\(0, 300\)">\s*<title>typescript<\/title>/);
  expect(body.match(/<title>typescript<\/title>/g)).toHaveLength(2);
});

for (const theme of ["light", "dark"]) {
  test(`${theme} theme and center alignment`, async () => {
    const body = await (await request(`i=py,js&theme=${theme}&align=center&titles=true&perline=1`)).text();
    expect(body).toContain('width="100%" height="104"');
    expect(body).toContain(`<title>python-${theme}</title>`);
    expect(body).toContain(await Bun.file(`assets/python-${theme}.svg`).text());
    expect(body).toContain("<title>javascript</title>");
  });
}

test("rejects extreme repeat expansion before streaming the response", async () => {
  const query = new Array(100).fill("zustand").join(",");
  expect((await request(`i=${query}`)).status).toBe(413);
});

test("all renders every ID once with the requested theme", async () => {
  const body = await (await request("i=all&theme=light&titles=true&perline=50")).text();
  const titles = [...body.matchAll(/<title>([a-z0-9]+)(?:-light)?<\/title>/g)].map(match => match[1]);
  expect(titles).toEqual(ids);
  expect(body).toContain(await Bun.file("assets/python-light.svg").text());
  expect(body).toContain(await Bun.file("assets/javascript.svg").text());
});

test("bulk grids preserve aliased, blank and repeated slots", async () => {
  const result = await request(`i=${ids.slice(0, 41).join(",")},py,__proto__,python&theme=light&titles=false`);
  expect(result.status).toBe(200);
  const body = await result.text();
  const titles = [...body.matchAll(/<title>([^<]*)<\/title>/g)].map(match => match[1]);
  expect(titles.slice(-3)).toEqual(["python-light", "", "python-light"]);
  expect(body).toContain(await Bun.file("assets/python-light.svg").text());
});

for (const query of ["", "i=", "i=py&theme=auto", "i=js&theme=blue", ...["0", "-1", "51", "2.5", "2abc", "1e1"].map(n => `i=js&perline=${n}`)]) {
  test(`rejects invalid query: ${query}`, async () => {
    expect((await request(query)).status).toBe(400);
  });
}
