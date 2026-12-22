# KRIZZ MART Budget Calculator — Firebase fixed setup

This ZIP contains a fresh responsive Budget Calculator with Firebase Email/Password authentication and Realtime Database storage. Each signed-in user can read and write only their own records.

## Why the old red error appeared
`auth/api-key-not-valid` means the Firebase Web API key configured in the old website was invalid, missing, mistyped, or belonged to a different project. A new ZIP cannot contain your real key because only you can access your Firebase project. This version includes a Firebase setup screen so you can paste the correct config without editing code.

## One-time Firebase setup
1. Open https://console.firebase.google.com/ and select your project (or create one).
2. Open Project settings ⚙️ → General → Your apps. Add a Web app if one does not exist.
3. Under SDK setup and configuration choose **Config**. Copy the complete config object.
4. Open **Authentication** → **Sign-in method** → enable **Email/Password**.
5. Open **Realtime Database** → Create database.
6. Open Realtime Database → Rules. Replace the rules with the contents of `database.rules.json`, then click Publish.
7. Open the website, press **Firebase setup**, paste the config JSON and save.
8. Create your account. Then log in on other devices using that account.

## GitHub Pages upload on Android 16
1. Download and extract this ZIP on your Android device.
2. Open your GitHub repository in Chrome.
3. Choose **Add file → Upload files**.
4. Upload `index.html`, `styles.css`, `app.js`, `firebase-config.js`, `database.rules.json`, and `README.md` from the extracted folder.
5. Commit changes. Keep all files in the repository root (same level).
6. In repository Settings → Pages, choose Deploy from a branch → `main` → `/ (root)` and Save.
7. Open the published Pages URL and complete Firebase setup.

## Features
- Login, create account, forgot password
- Income and expense transactions
- Automatic income, expense and balance totals
- Category, date and note fields
- Search, delete and CSV export
- Firebase Realtime Database live sync
- Per-user database isolation enforced by security rules

## Security notes
- Never publish a Firebase service-account JSON or private key.
- Firebase Web API keys are identifiers, not passwords. Security comes from Authentication and database rules.
- The included rules allow each authenticated user to access only `/users/{their-own-uid}`.
- If you use Firebase App Check, configure it for your deployed website separately.
- This is a basic personal budget tracker, not accounting or tax software.
