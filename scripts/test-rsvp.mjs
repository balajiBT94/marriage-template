/**
 * Send a real RSVP POST to a deployed endpoint and print the response.
 *
 * Usage:
 *   npm run test:rsvp -- https://script.google.com/macros/s/XXX/exec
 *   RSVP_ENDPOINT=https://... npm run test:rsvp
 *
 * This creates a test row in the private Google Sheet. Delete the row after
 * testing. The name includes "TEST" so it is easy to find.
 */
const endpoint = process.argv[2] || process.env.RSVP_ENDPOINT || "";

if (!endpoint) {
  console.error("Pass your Apps Script /exec URL as an argument.");
  console.error("Example: npm run test:rsvp -- https://script.google.com/macros/s/ABC/exec");
  process.exit(1);
}

const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
const payload = {
  version: 1,
  name: `TEST RSVP ${suffix}`,
  phone: "+91 98400 00000",
  attending: "yes",
  attendees: 2,
  message: "Automated production test. Please delete this row.",
  submittedAt: new Date().toISOString(),
  inviteUrl: "https://example.github.io/marriage-template/",
  website: "",
  elapsedMs: 7000,
};

console.log(`POST ${endpoint}`);

try {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
    redirect: "follow",
  });
  const text = await response.text();
  console.log(`HTTP ${response.status}`);
  console.log(text);

  let body;
  try {
    body = JSON.parse(text);
  } catch {
    console.error("\nThe endpoint returned non-JSON (often an HTML login/error page).");
    console.error("Check: Deploy → Manage deployments → Web app → Who has access = Anyone.");
    process.exit(1);
  }

  if (!body.ok) {
    console.error("\nSubmission rejected:", body.error || body.code || "unknown error");
    process.exit(1);
  }

  console.log("\n✓ RSVP accepted. Reference:", body.reference || "(none)");
  console.log("Open the private Google Sheet and confirm the TEST RSVP row exists.");
  console.log("Then delete that row.");
} catch (error) {
  console.error("\nRequest failed:", error.message);
  console.error("If this is a CORS/network error, open the /exec URL in a browser and check the deployment access setting.");
  process.exit(1);
}
