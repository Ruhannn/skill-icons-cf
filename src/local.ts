export async function readAsset(path: string) {
  const file = Bun.file(`assets/${path}`);
  return await file.exists() ? new Response(file) : new Response(null, { status: 404 });
}

export const ASSETS = {
  fetch(url: string) {
    return readAsset(new URL(url).pathname.slice(1));
  },
};
