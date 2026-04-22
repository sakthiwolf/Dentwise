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

const id = process.argv[2];
if (!id) {
  console.error("Usage: npx tsx scripts/fetch-resend-email.ts <message-id>");
  process.exit(1);
}

if (!process.env.RESEND_API_KEY) {
  console.error("RESEND_API_KEY not found in environment");
  process.exit(1);
}

(async function(){
  try{
    const res = await fetch(`https://api.resend.com/emails/${id}`, {
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        Accept: "application/json",
      },
    });

    const data = await res.json();
    console.log("Status:", res.status);
    console.log(JSON.stringify(data, null, 2));
  }catch(e){
    console.error("Fetch error:", e);
    process.exit(1);
  }
})();
