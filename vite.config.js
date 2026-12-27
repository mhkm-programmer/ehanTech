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

/** The files pdf.js fetches for scans, Asian letters and usual fonts, at /pdfjs/. */
const pdfFiles = () => ({
  name: "pdf-files",
  configureServer(server) {
    server.middlewares.use("/pdfjs", (req, res, next) => { const file = `node_modules/pdfjs-dist${decodeURIComponent(req.url.split("?")[0])}`; if (file.includes("..") || !existsSync(file)) { next(); return; } if (file.endsWith(".wasm")) res.setHeader("Content-Type", "application/wasm"); if (file.endsWith(".js")) res.setHeader("Content-Type", "text/javascript"); res.end(readFileSync(file)); });
  },
  writeBundle({ dir }) { for (const name of ["cmaps", "standard_fonts", "wasm", "iccs"]) cpSync(`node_modules/pdfjs-dist/${name}`, `${dir}/pdfjs/${name}`, { recursive: true }); },
});

/** The pictures of the ready 3D designs, kept together in scripts/designs.pack, at /designs/. */
const designPictures = () => {
  const open = () => { const pack = readFileSync("scripts/designs.pack"); const long = pack.readUInt32LE(0); let at = 4 + long; return JSON.parse(pack.subarray(4, at)).map(([name, size]) => { const picture = pack.subarray(at, at + size); at += size; return [name, picture]; }); };
  let kept;
  return {
    name: "design-pictures",
    configureServer(server) { server.middlewares.use("/designs", (req, res, next) => { kept ||= new Map(open()); const one = kept.get(req.url.split("?")[0].slice(1)); if (!one) { next(); return; } res.setHeader("Content-Type", "image/webp"); res.end(one); }); },
    writeBundle({ dir }) { mkdirSync(`${dir}/designs`, { recursive: true }); for (const [name, picture] of open()) writeFileSync(`${dir}/designs/${name}`, picture); },
  };
};

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [ownIcons(), pdfFiles(), designPictures(), react()],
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
