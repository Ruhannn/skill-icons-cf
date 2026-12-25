import { readdirSync } from "node:fs";

export const themes = ["dark", "light"] as const;
const svgFiles = readdirSync("assets").filter(file => file.endsWith(".svg")).sort();
const files = new Set(svgFiles);
export const ids = [...new Set(svgFiles.map(file => file.replace(/(?:-dark|-light)?\.svg$/, "")))];
export const themed = new Set<string>();

for (const id of ids) {
  const plain = files.has(`${id}.svg`);
  if (!/^[a-z0-9]+$/.test(id) || themes.some(theme => files.has(`${id}-${theme}.svg`) === plain)) {
    throw new Error(`Expected ${id}.svg or both light and dark variants with a lowercase alphanumeric ID`);
  }
  if (!plain) themed.add(id);
}
