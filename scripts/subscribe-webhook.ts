import "dotenv/config";

const token = process.env.WHATSAPP_ACCESS_TOKEN;
const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
let wabaId = process.env.WHATSAPP_WABA_ID;

if (!token || !phoneNumberId) {
  console.error("Set WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID in .env");
  process.exit(1);
}

async function get(path: string) {
  const res = await fetch(`https://graph.facebook.com/v21.0${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

async function post(path: string) {
  const res = await fetch(`https://graph.facebook.com/v21.0${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

async function findWabaId(): Promise<string | null> {
  if (wabaId) return wabaId;

  console.log("Looking up WABA ID from your phone number ID...\n");

  const fields = [
    "whatsapp_business_account{id}",
    "whatsapp_business_account",
    "owner_business_info",
  ];

  for (const field of fields) {
    const data = (await get(`/${phoneNumberId}?fields=${field}`)) as Record<
      string,
      unknown
    >;
    if (data.error) {
      console.log(`Field "${field}": ${(data.error as { message: string }).message}`);
      continue;
    }

    const waba = data.whatsapp_business_account as { id?: string } | string | undefined;
    if (typeof waba === "object" && waba?.id) return waba.id;
    if (typeof waba === "string") return waba;

    const owner = data.owner_business_info as { id?: string } | undefined;
    if (owner?.id) return owner.id;
  }

  return null;
}

async function main() {
  const resolvedWabaId = await findWabaId();

  if (!resolvedWabaId) {
    console.error(
      "\nCould not auto-find WABA ID.\n\n" +
        "Find it manually in Meta dashboard:\n" +
        "  1. Go to https://developers.facebook.com/apps/ → your app\n" +
        "  2. Left menu: WhatsApp → API Setup (or Use cases → WhatsApp → Customize)\n" +
        "  3. Look for 'WhatsApp Business Account ID' — a long number near Phone Number ID\n" +
        "  4. Add to .env: WHATSAPP_WABA_ID=that_number\n"
    );
    process.exit(1);
  }

  console.log(`Using WABA ID: ${resolvedWabaId}`);
  console.log("(Add this to .env as WHATSAPP_WABA_ID to skip lookup next time)\n");

  const check = await get(`/${resolvedWabaId}/subscribed_apps`);
  console.log("Current subscriptions:", JSON.stringify(check, null, 2));

  const sub = await post(`/${resolvedWabaId}/subscribed_apps`);
  console.log("\nSubscribe result:", JSON.stringify(sub, null, 2));

  if ((sub as { success?: boolean }).success) {
    console.log("\nSuccess! Now send a WhatsApp message and watch:");
    console.log("  - ngrok: http://127.0.0.1:4040");
    console.log("  - server terminal for [webhook] POST received");
  }
}

main().catch(console.error);
