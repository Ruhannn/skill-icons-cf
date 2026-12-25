import type { Artwork } from "./icons";

const step = 300;
const gap = 44;
const scale = 48 / (step - gap);

export function render(
  names: readonly string[],
  icons: Artwork,
  columns: number,
  align: "left" | "center" | "right",
  showTitles: boolean,
) {
  const width = Math.min(columns, names.length) * step - gap;
  const height = Math.ceil(names.length / columns) * step - gap;
  const pixels = Math.floor(width * scale);
  const displayWidth = align === "center" ? "100%" : align === "right" ? `calc(200% - ${pixels}px)` : pixels;

  const encoder = new TextEncoder();

  let index = 0;

  return new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(/* svg */`
            <svg width="${displayWidth}" height="${Math.floor(height * scale)}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1">
        `));
    },
    pull(controller) {
      if (index === names.length) {
        controller.enqueue(encoder.encode("</svg>"));
        controller.close();
        return;
      }

      const name = names[index];
      const x = (index % columns) * step;
      const y = Math.floor(index / columns) * step;

      index++;

      controller.enqueue(encoder.encode(/* svg */`
        <g transform="translate(${x}, ${y})">
                ${showTitles ? `<title>${name}</title>` : ""}
          ${icons[name] ?? ""}
        </g>
		`));
    },
  });
}
