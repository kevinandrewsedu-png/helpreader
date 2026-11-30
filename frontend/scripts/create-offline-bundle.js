import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const outputDirectory = path.resolve(scriptDirectory, "..", "dist");
const indexPath = path.join(outputDirectory, "index.html");
const html = await fs.readFile(indexPath, "utf8");

function resolveDistAsset(url) {
  const cleanUrl = decodeURIComponent(url.split("?")[0]);
  return path.resolve(
    outputDirectory,
    cleanUrl.replace(/^\.?[\\/]/, "").replace(/\//g, path.sep)
  );
}

function contentType(assetPath) {
  const extension = path.extname(assetPath).toLowerCase();
  return {
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".otf": "font/otf",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
  }[extension];
}

async function inlineCssAssets(css, cssPath) {
  const references = [...css.matchAll(/url\((["']?)([^"')]+)\1\)/g)];
  let inlinedCss = css;
  for (const [, , source] of references) {
    if (source.startsWith("data:") || source.startsWith("http")) continue;
    const assetPath = path.resolve(path.dirname(cssPath), source.split("?")[0]);
    const type = contentType(assetPath);
    if (!type) {
      throw new Error(`Unsupported offline asset type: ${assetPath}`);
    }
    const data = (await fs.readFile(assetPath)).toString("base64");
    inlinedCss = inlinedCss.replace(
      source,
      `data:${type};base64,${data}`
    );
  }
  return inlinedCss;
}

let bundledHtml = html.replace(
  /<link\b[^>]*rel="modulepreload"[^>]*>\s*/g,
  ""
);

const styleLinks = [...bundledHtml.matchAll(/<link\b[^>]*href="([^"]+\.css)"[^>]*>/g)];
for (const [tag, source] of styleLinks) {
  const cssPath = resolveDistAsset(source);
  const css = await inlineCssAssets(await fs.readFile(cssPath, "utf8"), cssPath);
  bundledHtml = bundledHtml.replace(tag, `<style>${css}</style>`);
}

const scriptTag = bundledHtml.match(
  /<script\b[^>]*type="module"[^>]*src="([^"]+\.js)"[^>]*><\/script>/
);
if (!scriptTag) {
  throw new Error("Could not locate the built application script in dist/index.html.");
}
const scriptPath = resolveDistAsset(scriptTag[1]);
const applicationScript = (await fs.readFile(scriptPath, "utf8")).replace(
  /<\/script/gi,
  "<\\/script"
);
bundledHtml = bundledHtml.replace(
  scriptTag[0],
  `<script type="module">${applicationScript}</script>`
);
bundledHtml = bundledHtml.replace(
  /<link\b[^>]*rel="manifest"[^>]*>\s*/g,
  ""
);

const offlinePath = path.join(outputDirectory, "offline.html");
await fs.writeFile(offlinePath, bundledHtml, "utf8");
console.log(`Created ${offlinePath}`);
