import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "skill-icons-cf",
		compatibilityDate: "2026-06-01",
		entrypoint: "src/index.ts",
		workersDev: true,
		env: {
			CF_VERSION_METADATA: bindings.versionMetadata(),
			ASSETS: bindings.assets(),
		},
	},
});
