import { ids, themed } from "../.generated/icons.json";
import aliases from "./aliases";

export type Theme = "dark" | "light";
export type Assets = { fetch(url: string): Promise<Response> };
export type Artwork = Partial<Record<string, string>>;

const known = new Set(ids);
const variants = new Set(themed);

const maxIndividualReads = 40;

export function resolveIcons(query: string, theme: Theme) {
  const names = query === "all" ? ids : query.split(",");
  return names.map(name => {
    const id = known.has(name) ? name : Object.hasOwn(aliases, name) ? aliases[name] : "";
    return variants.has(id) ? `${id}-${theme}` : id;
  });
}

export async function loadIcons(assets: Assets, names: readonly string[], theme: Theme): Promise<Artwork> {
  async function get(path: string) {
    const response = await assets.fetch(`https://assets.local/${path}`);
    if (!response.ok) throw new Error(`Missing icon asset: ${path}`);
    return response;
  }

  const unique = new Set(names);
  unique.delete("");
  if (unique.size > maxIndividualReads) {
    return (await get(`_catalog/${theme}.json`)).json();
  }

  const icons: Artwork = {};
  await Promise.all(Array.from(unique, async name => {
    icons[name] = await (await get(`${name}.svg`)).text();
  }));
  return icons;
}
