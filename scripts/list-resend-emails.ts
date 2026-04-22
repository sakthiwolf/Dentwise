import fs from "fs";
import path from "path";

// Load .env
try {
  const envPath = path.resolve(process.cwd(), ".env");
  if (fs.existsSync(envPath)) {
    const env = fs.readFileSync(envPath, "utf8");
    env.split(/\r?\n/).forEach((line) => {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m) {
        const key = m[1];
        let val = m[2] || "";
        if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
        if (process.env[key] === undefined) process.env[key] = val;
      }
    });
  }
} catch (e) {
  // ignore
}

if (!process.env.RESEND_API_KEY) {
  console.error("RESEND_API_KEY not found in environment");
  process.exit(1);
}

(async function(){
  try{
    const listRes = await fetch(`https://api.resend.com/emails?limit=10`, {
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        Accept: "application/json",
      },
    });

    const listData = await listRes.json();
    if (!listRes.ok) {
      console.error("Failed to list emails:", listRes.status, listData);
      process.exit(1);
    }

    const emails = listData.data || listData;
    if (!Array.isArray(emails)) {
      console.log(JSON.stringify(listData, null, 2));
      return;
    }

    for (const e of emails) {
      console.log("-----");
      console.log(`id: ${e.id}`);
      console.log(`to: ${JSON.stringify(e.to)}`);
      console.log(`subject: ${e.subject}`);
      console.log(`last_event: ${e.last_event}`);

      // fetch details for this email
      const detailRes = await fetch(`https://api.resend.com/emails/${e.id}`, {
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          Accept: "application/json",
        },
      });
      const detail = await detailRes.json();
      console.log("status:", detailRes.status);
      if (detail.text) console.log("text:\n", detail.text);
      if (detail.html) console.log("html snippet:\n", detail.html.slice(0, 800));
    }
  }catch(e){
    console.error("Error listing emails:", e);
    process.exit(1);
  }
})();
