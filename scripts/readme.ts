import { ids, themed } from "./catalog";

const columns = 6;
const rows = Math.ceil(ids.length / columns);
const table = ["| ID | Icon ".repeat(columns) + "|", "| :---: | :---: ".repeat(columns) + "|"];
for (let row = 0; row < rows; row++) {
  let line = "";
  for (let col = 0; col < columns; col++) {
    const id = ids[col * rows + row];
    if (!id) {
      line += "| | | ";
      continue;
    }
    const file = themed.has(id) ? `${id}-dark` : id;
    line += `| \`${id}\` | <img src="./assets/${file}.svg" width="48" alt=""> `;
  }
  table.push(line + "|");
}

const readme = Bun.file("README.md");
const current = await readme.text();
const region = /<!-- icons:start -->[\s\S]*?<!-- icons:end -->/;
if (!region.test(current)) throw new Error("Missing README icon table markers");
const next = current.replace(region, `<!-- icons:start -->\n\n${table.join("\n")}\n\n<!-- icons:end -->`);
if (current !== next) {
  if (process.argv.includes("--check")) throw new Error("Run bun run readme to update the icon list");
  await Bun.write(readme, next);
}
