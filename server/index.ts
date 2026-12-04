import express from "express";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Serve static files from dist/public in production
  const staticPath =
    process.env.NODE_ENV === "production"
      ? path.resolve(__dirname, "public")
      : path.resolve(__dirname, "..", "dist", "public");

  app.get(/^\/SF6\/?$/, (req, res) => {
    const query = req.originalUrl.indexOf("?");
    res.redirect(308, "/sf6/" + (query === -1 ? "" : req.originalUrl.slice(query)));
  });
  app.use(express.static(staticPath));

  // Known pages already have static entries. Preserve the 404 for unknown paths.
  app.get("*", (_req, res) => {
    res.status(404).sendFile(path.join(staticPath, "404.html"));
  });

  const port = process.env.PORT || 3000;

  server.listen(Number(port), process.env.HOST || "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
