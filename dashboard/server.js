const { parse } = require("url");
const next = require("next");
const { createServer } = require("http");

const port = parseInt(process.env.PORT || "3010");
const app = next({ dev: false });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    void handle(req, res, parsedUrl);
  }).listen(port, "0.0.0.0", () => {
    console.log(`> The Firm running on http://0.0.0.0:${port}`);
    console.log(`> Expose externally with: ngrok http ${port} --basic-auth="user:pass"`);
  });
});
