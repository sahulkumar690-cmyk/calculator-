// Run this script ONLY on a trusted computer/server, never in the browser.
// 1) npm install firebase-admin
// 2) Set GOOGLE_APPLICATION_CREDENTIALS to a private service-account JSON path.
// 3) Replace USER_UID with the target user's Firebase Authentication UID.
// 4) Run: node admin-set-claim.js
const admin = require("firebase-admin");
admin.initializeApp({ credential: admin.credential.applicationDefault() });
const USER_UID = "PASTE_USER_UID_HERE";
admin.auth().setCustomUserClaims(USER_UID, { admin: true })
  .then(() => console.log("Admin claim assigned. Ask the user to sign out and sign in again."))
  .catch(err => { console.error(err); process.exit(1); });
