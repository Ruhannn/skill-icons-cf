import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
	publicDir: "assets",
	server: { allowedHosts: ["assets.local"] },
	plugins: [cloudflare()],
});
