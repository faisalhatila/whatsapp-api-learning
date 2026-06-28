import "dotenv/config";

const token = process.env.WHATSAPP_ACCESS_TOKEN;
const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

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

async function main() {
  console.log("=== Phone number ===");
  const phone = await get(
    `/${phoneNumberId}?fields=display_phone_number,verified_name,id`
  );
  console.log(JSON.stringify(phone, null, 2));

  console.log("\n=== Token scopes (looking for WABA ID) ===");
  const debug = (await get(
    `/debug_token?input_token=${encodeURIComponent(token)}`
  )) as {
    data?: {
      app_id?: string;
      is_valid?: boolean;
      granular_scopes?: Array<{ scope: string; target_ids?: string[] }>;
    };
  };

  const data = debug.data;
  if (!data?.is_valid) {
    console.log("Token invalid or expired — generate a new one in Meta dashboard.");
    console.log(JSON.stringify(debug, null, 2));
    return;
  }

  console.log("App ID:", data.app_id);

  const wabaScopes = (data.granular_scopes ?? []).filter((s) =>
    s.scope.includes("whatsapp")
  );

  for (const scope of wabaScopes) {
    console.log(`\nScope: ${scope.scope}`);
    console.log("Target IDs:", scope.target_ids?.join(", ") ?? "none");
  }

  const wabaId = wabaScopes
    .flatMap((s) => s.target_ids ?? [])
    .find((id) => id.length >= 15);

  if (wabaId) {
    console.log(`\n>>> Likely WABA ID: ${wabaId}`);
    console.log(`Add to .env: WHATSAPP_WABA_ID=${wabaId}`);
  }
}

main().catch(console.error);
