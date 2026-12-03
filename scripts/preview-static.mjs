import { createServer } from "node:http";
import { existsSync, createReadStream, statSync } from "node:fs";
import { join, extname, resolve } from "node:path";

const root = resolve(".output/public");
const host = process.env.NITRO_HOST || "0.0.0.0";
const requestedPort = Number(process.env.PORT || 3000);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
};

const server = createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url || "/", "http://localhost").pathname);
  const requested = join(root, pathname);
  const file = existsSync(requested) && statSync(requested).isFile() ? requested : join(root, "index.html");

  if (!existsSync(file)) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Build files not found. Run npm run build first.");
    return;
  }

  response.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" });
  createReadStream(file).pipe(response);
});

function listen(port) {
  server.once("error", (error) => {
    if (error.code === "EADDRINUSE") {
      listen(port + 1);
      return;
    }
    throw error;
  });
  server.listen(port, host, () => {
    console.log(`Preview server: http://${host === "0.0.0.0" ? "localhost" : host}:${port}/`);
  });
}

listen(requestedPort);
