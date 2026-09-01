import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number.parseInt(process.env.PORT || "4173", 10);
const host = process.env.HOST || "0.0.0.0";

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".ogg": "audio/ogg",
};

const resolveFile = (requestUrl) => {
  const pathname = decodeURIComponent(new URL(requestUrl, "http://localhost").pathname);
  const requestedPath = pathname === "/" ? "/index.html" : pathname;
  const publicPath = requestedPath.startsWith("/samples/")
    ? `/public${requestedPath}`
    : requestedPath;
  const filePath = path.resolve(root, `.${publicPath}`);
  if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
    return null;
  }
  return filePath;
};

const sendFile = async (response, filePath) => {
  const file = await readFile(filePath);
  const extension = path.extname(filePath).toLowerCase();
  response.writeHead(200, {
    "Cache-Control": extension === ".html" ? "no-cache" : "public, max-age=31536000, immutable",
    "Content-Type": contentTypes[extension] || "application/octet-stream",
  });
  response.end(file);
};

const server = createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end("Method Not Allowed");
    return;
  }

  try {
    let filePath = resolveFile(request.url || "/");
    if (!filePath) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }
    try {
      if (!(await stat(filePath)).isFile()) throw new Error("Not a file");
    } catch {
      filePath = path.join(root, "index.html");
    }
    if (request.method === "HEAD") {
      response.writeHead(200, {
        "Content-Type": contentTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      });
      response.end();
      return;
    }
    await sendFile(response, filePath);
  } catch (error) {
    console.error(error);
    response.writeHead(500);
    response.end("Internal Server Error");
  }
});

server.listen(port, host, () => {
  console.log(`pulsewidth-stuff listening on http://${host}:${port}`);
});