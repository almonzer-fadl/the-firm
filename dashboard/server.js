const { createServer } = require("https");
const { parse } = require("url");
const next = require("next");
const fs = require("fs");
const path = require("path");

const dev = process.env.NODE_ENV !== "production";
const port = parseInt(process.env.PORT || "3010");
const app = next({ dev });
const handle = app.getRequestHandler();

const certDir = process.env.CERT_DIR || path.join(process.env.HOME, ".openclaw/certs");
const hostname = "limamike.tailc04786.ts.net";

app.prepare().then(() => {
  // Try HTTPS first
  try {
    const httpsOptions = {
      key: fs.readFileSync(path.join(certDir, `${hostname}.key`)),
      cert: fs.readFileSync(path.join(certDir, `${hostname}.crt`)),
    };
    createServer(httpsOptions, (req, res) => {
      const parsedUrl = parse(req.url, true);
      void handle(req, res, parsedUrl);
    }).listen(port, "0.0.0.0", () => {
      console.log(`> The Firm running on https://${hostname}:${port}`);
    });
  } catch {
    // Fallback to HTTP
    const { createServer: createHttp } = require("http");
    createHttp((req, res) => {
      const parsedUrl = parse(req.url, true);
      void handle(req, res, parsedUrl);
    }).listen(port, "0.0.0.0", () => {
      console.log(`> The Firm running on http://0.0.0.0:${port} (no HTTPS — mic may not work)`);
    });
  }
});
