import { readFileSync } from "node:fs";
import { ids, themed, themes } from "./catalog";

const single: Record<string, string> = {};
for (const id of ids) {
  if (!themed.has(id)) single[id] = readFileSync(`assets/${id}.svg`, "utf8");
}
for (const theme of themes) {
  const icons = { ...single };
  for (const id of themed) {
    const name = `${id}-${theme}`;
    icons[name] = readFileSync(`assets/${name}.svg`, "utf8");
  }
  await Bun.write(`assets/_catalog/${theme}.json`, JSON.stringify(icons));
}
await Bun.write(".generated/icons.json", JSON.stringify({ ids, themed: [...themed] }));
