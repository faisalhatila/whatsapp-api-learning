import "dotenv/config";

const token = process.env.WHATSAPP_ACCESS_TOKEN;
const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

if (!token || !phoneNumberId) {
  console.error("Missing WHATSAPP_ACCESS_TOKEN or WHATSAPP_PHONE_NUMBER_ID in .env");
  process.exit(1);
}

async function get(path: string) {
  const res = await fetch(`https://graph.facebook.com/v21.0${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

async function main() {
  console.log("Checking Meta WhatsApp setup...\n");

  const phone = await get(
    `/${phoneNumberId}?fields=display_phone_number,verified_name,quality_rating`
  );
  console.log("Phone number:", JSON.stringify(phone.data, null, 2));

  const me = await get("/me?fields=id,name");
  console.log("\nToken user/app context:", JSON.stringify(me.data, null, 2));

  // WABA id is shown on Meta dashboard; try common lookup via businesses
  const businesses = await get("/me/businesses?fields=id,name");
  console.log("\nBusinesses:", JSON.stringify(businesses.data, null, 2));
}

main().catch(console.error);
