import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT || 4173);

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

function safePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const resolved = path.normalize(path.join(root, decoded));
  if (!resolved.startsWith(root)) return null;
  return resolved;
}

async function resolveFile(urlPath) {
  let filePath = safePath(urlPath);
  if (!filePath) return null;

  try {
    const info = await stat(filePath);
    if (info.isDirectory()) filePath = path.join(filePath, "index.html");
  } catch {
    if (!path.extname(filePath)) {
      const htmlGuess = `${filePath}.html`;
      try {
        await stat(htmlGuess);
        filePath = htmlGuess;
      } catch {
        return path.join(root, "404.html");
      }
    } else {
      return path.join(root, "404.html");
    }
  }

  return filePath;
}

const server = http.createServer(async (req, res) => {
  try {
    const filePath = await resolveFile(req.url || "/");
    const data = await readFile(filePath);
    const ext = path.extname(filePath);
    const status = filePath.endsWith("404.html") && req.url !== "/404.html" ? 404 : 200;
    res.writeHead(status, { "Content-Type": types[ext] || "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Server error");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`BIBI site running at http://127.0.0.1:${port}`);
});
