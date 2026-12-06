// DB patch: log failed meta lookups and fall back to Cinemeta for IMDb ids
// when none of the profile's addons returns a title.
const fs = require("fs");
const file = "src/lib/addons/client.ts";
let src = fs.readFileSync(file, "utf8");
function swap(from, to) {
	if (!src.includes(from)) {
		console.error("patch-meta: anchor not found:\n" + from);
		process.exit(1);
	}
	src = src.replace(from, to);
}
swap(
	`this.request(addon, { resource: "meta", type, id }).catch(() => null),`,
	`this.request(addon, { resource: "meta", type, id }).catch((error) => {
				this.logger?.warn("Addon meta request failed", {
					addon: addon.manifest.id,
					type,
					id,
					error: String(error),
				});
				return null;
			}),`,
);
swap(
	`			fallback ??= { meta: normalizeMeta(meta), addon };
		}
		return fallback;`,
	`			fallback ??= { meta: normalizeMeta(meta), addon };
		}
		if (fallback) {
			return fallback;
		}
		if (/^tt\\d+/.test(id) && (type === "movie" || type === "series")) {
			const cinemeta = {
				url: "https://v3-cinemeta.strem.io/manifest.json",
				name: "Cinemeta",
				enabled: true,
				sortOrder: 9999,
				baseUrl: "https://v3-cinemeta.strem.io",
				manifest: {
					id: "com.linvo.cinemeta",
					version: "3.0.0",
					name: "Cinemeta",
					types: ["movie", "series"],
					idPrefixes: ["tt"],
					resources: ["meta"],
					catalogs: [],
				},
			} as unknown as InstalledAddon;
			const backup = ((await this.request(cinemeta, { resource: "meta", type, id }).catch((error) => {
				this.logger?.warn("Cinemeta fallback failed", { type, id, error: String(error) });
				return null;
			})) as { meta?: Meta } | null)?.meta;
			if (backup && !contradicts(backup, id)) {
				this.logger?.warn("Title from Cinemeta fallback", {
					type,
					id,
					providers: providers.map((p) => p.manifest.id).join(","),
				});
				return { meta: normalizeMeta(backup), addon: cinemeta };
			}
		}
		this.logger?.warn("No title found for id", {
			type,
			id,
			providers: providers.map((p) => p.manifest.id).join(",") || "none",
		});
		return null;`,
);
fs.writeFileSync(file, src);
console.log("patch-meta: applied");
