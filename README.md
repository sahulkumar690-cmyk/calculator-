# KRIZZ MART Premium Budget Calculator

A responsive multi-user budget app built with HTML, CSS, JavaScript, Firebase Authentication and Firebase Realtime Database.

## Features
- Email/password signup, login, password reset and logout
- Per-user income and expense records
- Monthly dashboard and spending doughnut chart
- Category-wise budgets and overspending indicators
- Savings goals and progress tracking
- Monthly reports, CSV export and print
- Admin user directory using Firebase custom claims
- Mobile responsive layout

## 1. Create and configure Firebase
1. Open https://console.firebase.google.com/ and create a project.
2. In Project settings > General > Your apps, add a Web app.
3. Copy the Firebase web configuration into `firebase-config.js`.
4. In Build > Authentication > Sign-in method, enable **Email/Password**.
5. In Build > Realtime Database, create a database.
6. Paste `database.rules.json` into Realtime Database > Rules and publish.
7. Make sure `databaseURL` in `firebase-config.js` exactly matches the URL shown in Realtime Database.

Important: do not share a Firebase service-account JSON file or place it in this website.

## 2. Run locally
Because this uses JavaScript modules, serve the folder over HTTP (do not open index.html directly as a file).
- VS Code: use the Live Server extension.
- Or use any static web server.
- Open the local URL in Chrome and test account creation.

## 3. Deploy to Firebase Hosting
Install Node.js and Firebase CLI on a computer:
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
```
Choose the existing Firebase project. Set the public directory to `.` (the project folder) and configure as a single-page app: No. Do not overwrite `index.html`.
Then:
```bash
firebase deploy --only hosting
```
If the CLI asks about GitHub automatic deploys, choose No unless you want that workflow.

## 4. Android phone setup
1. Download the project ZIP and extract it using Files by Google or another ZIP app.
2. Edit `firebase-config.js` using a code editor such as Acode or another HTML editor.
3. Paste your Firebase Web App config and save.
4. For deployment, use Firebase Hosting from a computer, or upload the project folder to a GitHub repository and connect it to a supported static hosting service.
5. Open the deployed HTTPS website in Chrome on Android.
6. Chrome menu > Add to Home screen to use it like an app shortcut.

Do not open `index.html` directly from Downloads: module imports and Firebase require an HTTP/HTTPS origin.

## 5. Multi-user and data isolation
Each authenticated user writes only under `/users/{their-auth-uid}`. The Realtime Database rules deny public access and allow a user to read/write only their own node. Admins can read the separate `/userDirectory` index when a trusted administrator assigns the `admin: true` custom claim. Each user can write only their own directory entry.

## 6. Enable an administrator (optional)
The browser cannot safely make itself an admin. To grant admin access:
1. Create a private server environment and install `firebase-admin`.
2. Use a service account securely (never upload it to Hosting or GitHub).
3. Edit `admin-set-claim.js`, enter the target user's Authentication UID, and run it in the trusted environment.
4. Ask that user to sign out and sign in again.
5. The Admin navigation item will appear.

## 7. Before production
- Configure Firebase billing alerts and usage limits.
- Review Firebase Authentication email/password settings and authorized domains.
- Test rules using the Firebase Rules Playground / Emulator.
- Consider enabling email verification and adding account deletion/export workflows.
- Back up your Realtime Database regularly.
- Admin custom claims must be assigned only by a trusted administrator.

## Data model
```text
userDirectory
  {uid}: name, email, createdAt
users
  {uid}
    profile
    transactions
      {transactionId}: type, amount, category, date, description
    budgets
      YYYY-MM|Category: amount
    goals
      {goalId}: name, target, saved, date
```

## Notes
- Currency is INR.
- Monthly totals use the transaction date.
- Savings = income - expenses. A negative value means spending exceeded recorded income.
- The app is a starter production foundation; review, test and harden it before storing sensitive financial data at scale.
