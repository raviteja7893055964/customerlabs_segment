import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 4000;
const WEBHOOK_URL = process.env.REACT_APP_WEBHOOK_URL || process.env.WEBHOOK_URL;

if (!WEBHOOK_URL) {
  console.warn("Warning: WEBHOOK_URL not set for proxy. Set REACT_APP_WEBHOOK_URL or WEBHOOK_URL.");
}

app.post("/api/send-segment", async (req, res) => {
  try {
    const resp = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });

    const text = await resp.text().catch(() => "");
    res.status(resp.status || 200).send(text || "OK");
  } catch (err) {
    console.error("Proxy error:", err);
    res.status(500).json({ error: "Proxy failed to forward request" });
  }
});
app.get("/", (req, res) => {
  res.send("Backend proxy running!");
});
app.listen(PORT, () => {
  console.log(`Proxy running on http://localhost:${PORT} -> forwarding to ${WEBHOOK_URL}`);
});
