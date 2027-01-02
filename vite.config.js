import { dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * react-icons keeps every icon in one file, so all icons of the whole site would end up in the
 * first download. This puts each icon's drawing into the file that uses it instead.
 */
const ownIcons = () => {
  const drawings = {};
  return {
    name: "own-icons",
    apply: "build",
    enforce: "pre",
    transform(code, id) {
      if (!/\/src\/.*\.jsx?$/.test(id) || !code.includes("react-icons/fa")) return null;
      if (!drawings.FaCheck) for (const [, name, drawing] of readFileSync("node_modules/react-icons/fa/index.esm.js", "utf8").matchAll(/export function (\w+) \(props\) \{\s*return GenIcon\((.*?)\)\(props\);/gs)) drawings[name] = drawing;
      const made = [];
      const next = code.replace(/import\s*\{([^}]*)\}\s*from\s*["']react-icons\/fa["'];?/g, (_, names) => {
        for (const name of names.split(",").map((n) => n.trim()).filter(Boolean)) {
          if (!drawings[name]) this.error(`No icon called ${name}`);
          made.push(`const ${name} = /* @__PURE__ */ iconFrom(${drawings[name]});`);
        }
        return "";
      });
      return { code: `import { GenIcon as iconFrom } from "react-icons/lib";\n${made.join("\n")}\n${next}`, map: null };
    },
  };
};

/** Files that begin with "// @baked" hold lists made from other files. The build works them out and keeps only the result. */
const baked = () => ({
  name: "baked",
  apply: "build",
  enforce: "pre",
  async load(id) {
    if (!/\/src\/.*\.js$/.test(id) || !readFileSync(id, "utf8").startsWith("// @baked")) return null;
    const all = await import(`${pathToFileURL(id).href}?${Date.now()}`);
    const plain = (key, value) => { if (typeof value === "function" || value instanceof RegExp) this.error(`${id}: ${key} is not plain data`); return value; };
    return { code: Object.entries(all).map(([name, value]) => `export const ${name} = ${JSON.stringify(value, plain)};`).join("\n"), map: null };
  },
});

/** The files pdf.js fetches for scans, Asian letters and usual fonts, at /pdfjs/. */
const pdfFiles = () => ({
  name: "pdf-files",
  configureServer(server) {
    server.middlewares.use("/pdfjs", (req, res, next) => { const file = `node_modules/pdfjs-dist${decodeURIComponent(req.url.split("?")[0])}`; if (file.includes("..") || !existsSync(file)) { next(); return; } if (file.endsWith(".wasm")) res.setHeader("Content-Type", "application/wasm"); if (file.endsWith(".js")) res.setHeader("Content-Type", "text/javascript"); res.end(readFileSync(file)); });
  },
  writeBundle({ dir }) { for (const name of ["cmaps", "standard_fonts", "wasm", "iccs"]) cpSync(`node_modules/pdfjs-dist/${name}`, `${dir}/pdfjs/${name}`, { recursive: true }); },
});

/** Pictures kept together in one file: the 3D designs at /designs/, the shop products at /photos/real/, and page banners and rooms at /photos/pages/. */
const packed = (file, place) => {
  const open = () => { const pack = readFileSync(file); const long = pack.readUInt32LE(0); let at = 4 + long; return JSON.parse(pack.subarray(4, at)).map(([name, size]) => { const picture = pack.subarray(at, at + size); at += size; return [name, picture]; }); };
  let kept;
  return {
    name: `pictures-${place}`,
    configureServer(server) { server.middlewares.use(`/${place}`, (req, res, next) => { kept ||= new Map(open()); const one = kept.get(req.url.split("?")[0].slice(1)); if (!one) { next(); return; } res.setHeader("Content-Type", req.url.includes(".jpg") ? "image/jpeg" : "image/webp"); res.end(one); }); },
    writeBundle({ dir }) { for (const [name, picture] of open()) { mkdirSync(dirname(`${dir}/${place}/${name}`), { recursive: true }); writeFileSync(`${dir}/${place}/${name}`, picture); } },
  };
};

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [ownIcons(), baked(), pdfFiles(), packed("scripts/designs.pack", "designs"), packed("scripts/shop.pack", "photos/real"), packed("scripts/pages.pack", "photos/pages"), react()],
  build: {
    manifest: true, // scripts/prerender.mjs reads which file each page needs
    chunkSizeWarningLimit: 700, // the 3D library; it is only fetched by the 3D tools
    rollupOptions: {
      output: {
        // Keep large libraries in their own cacheable chunks.
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
        },
      },
    },
  },
});
