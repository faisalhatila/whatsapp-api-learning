import "dotenv/config";
import express from "express";
import webhookRouter from "./routes/webhook";

const app = express();
const PORT = process.env.PORT ?? "5000";

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/webhook", webhookRouter);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Webhook URL: http://localhost:${PORT}/webhook`);
});
