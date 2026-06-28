import { Router, Request, Response } from "express";
import { sendTextMessage } from "../services/whatsapp";
import type { WhatsAppWebhookPayload } from "../types/whatsapp";

const router = Router();

router.get("/", (req: Request, res: Response) => {
  console.log("[webhook] GET verification request received");
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  const verifyToken = process.env.VERIFY_TOKEN;

  if (!verifyToken) {
    console.error("VERIFY_TOKEN is not set in environment");
    res.sendStatus(500);
    return;
  }

  if (mode === "subscribe" && token === verifyToken) {
    console.log("Webhook verified successfully");
    res.status(200).send(challenge);
    return;
  }

  console.warn("Webhook verification failed");
  res.sendStatus(403);
});

router.post("/", (req: Request, res: Response) => {
  console.log("[webhook] POST received at", new Date().toISOString());
  const body = req.body as WhatsAppWebhookPayload;

  if (body.object !== "whatsapp_business_account") {
    console.warn("[webhook] Ignored — unexpected object:", body.object);
    res.sendStatus(404);
    return;
  }

  // Respond to Meta immediately — then send replies async
  res.sendStatus(200);

  for (const entry of body.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const value = change.value;

      for (const message of value.messages ?? []) {
        const sender = message.from;
        const text = message.text?.body ?? `[${message.type} message]`;
        const contact = value.contacts?.find((c) => c.wa_id === sender);

        console.log("--- New WhatsApp message ---");
        console.log(`From: ${contact?.profile.name ?? sender} (${sender})`);
        console.log(`Message: ${text}`);
        console.log(`Message ID: ${message.id}`);
        console.log("----------------------------");

        if (message.type === "text" && message.text?.body) {
          void sendTextMessage({
            to: sender,
            text: `You said: "${message.text.body}"`,
          }).catch((err) => console.error("Failed to send reply:", err));
        }
      }

      for (const status of value.statuses ?? []) {
        console.log(
          `Message ${status.id} status: ${status.status} (to ${status.recipient_id})`
        );
      }
    }
  }
});

export default router;
