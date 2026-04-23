# Mobile Shop Management System

A Firebase-backed React + Vite admin dashboard for mobile shop operations, including inventory, POS, recharge services, repairs, expenses, suppliers, staff, reports, and settings.

## Stack

- React
- Vite
- Tailwind CSS
- React Router
- Firebase Authentication
- Cloud Firestore
- Firebase Storage
- Firebase Hosting
- Recharts

## What Changed

The app now uses Firebase instead of local mock-only state:

- Firebase Auth for login/session state
- Firestore for app data collections
- Firebase Storage for logo upload
- Firebase Hosting config for SPA deployment
- Firestore seed support for initial shop data
- Firestore/Storage rules and Firebase CLI config

## Firebase Collections

- `categories`
- `products`
- `salesOrders`
- `recharges`
- `packageCatalog`
- `packageHistory`
- `repairs`
- `moneyTransfers`
- `expenses`
- `customers`
- `suppliers`
- `users`
- `settings/shop`
- `system/bootstrap`

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env` and fill in your Firebase Web App config values.

3. Create a Firebase Authentication email/password user in the Firebase console.

4. Start the app:

```bash
npm run dev
```

## Fill The Real Firebase Values

This project reads Firebase config from these Vite env keys:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

On Windows PowerShell, use this exact flow:

```powershell
Copy-Item .env.example .env
Copy-Item .firebaserc.example .firebaserc
npx firebase login --no-localhost
npx firebase projects:list
npx firebase use your-project-id
npx firebase apps:list web
npx firebase apps:sdkconfig web your-web-app-id
```

Copy the values from `firebase apps:sdkconfig web your-web-app-id` into `.env` like this:

```env
VITE_FIREBASE_API_KEY=from-sdkconfig-apiKey
VITE_FIREBASE_AUTH_DOMAIN=from-sdkconfig-authDomain
VITE_FIREBASE_PROJECT_ID=from-sdkconfig-projectId
VITE_FIREBASE_STORAGE_BUCKET=from-sdkconfig-storageBucket
VITE_FIREBASE_MESSAGING_SENDER_ID=from-sdkconfig-messagingSenderId
VITE_FIREBASE_APP_ID=from-sdkconfig-appId
VITE_FIREBASE_AUTO_SEED=false
VITE_USE_FIREBASE_EMULATORS=false
```

Then set your Firebase project id in `.firebaserc`:

```json
{
  "projects": {
    "default": "your-project-id"
  }
}
```

## Optional Local Emulators

Turn on emulator wiring in `.env`:

```bash
VITE_USE_FIREBASE_EMULATORS=true
```

Then run:

```bash
npm run emulators
```

## Firestore Seeding

The app can auto-seed on first authenticated run when:

```bash
VITE_FIREBASE_AUTO_SEED=true
```

You can also seed directly with admin credentials:

```bash
$env:GOOGLE_APPLICATION_CREDENTIALS="C:\\path\\to\\service-account.json"
$env:FIREBASE_PROJECT_ID="your-project-id"
npm run seed:firestore
```

For production, seed once, then keep `VITE_FIREBASE_AUTO_SEED=false`.

## Production Deployment

1. Create a Firebase project.
2. Enable Authentication with Email/Password.
3. Enable Firestore in production mode.
4. Enable Firebase Storage.
5. Add your web app in Firebase and copy the config into `.env`.
6. Create your first admin Auth user.
7. Build the frontend:

```bash
npm run build
```

8. Login to Firebase CLI:

```bash
npx firebase login
```

9. Point the project to your Firebase project by copying `.firebaserc.example` to `.firebaserc`.

10. Deploy:

```bash
npm run deploy
```

### Exact PowerShell Deploy Commands

```powershell
Copy-Item .env.example .env
Copy-Item .firebaserc.example .firebaserc
npx firebase login --no-localhost
npx firebase use your-project-id
npx firebase apps:list web
npx firebase apps:sdkconfig web your-web-app-id
npm install
npm run build
npm run deploy
```

If you want to deploy only specific parts:

```powershell
npm run deploy:rules
npm run deploy:hosting
```

## Available Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run seed:firestore`
- `npm run emulators`
- `npm run deploy`
- `npm run deploy:hosting`
- `npm run deploy:rules`

## Notes

- The app now uses live Firebase data and no longer depends on the mock local session flow.
- The first signed-in user profile is initialized automatically in Firestore if missing.
- For stricter enterprise-grade role enforcement, add Firebase custom claims or admin-managed Cloud Functions.
- Export buttons in Reports now support browser print-to-PDF and CSV download.

## Reference Docs

- Firebase Web setup: https://firebase.google.com/docs/web/setup
- Firebase Auth email/password: https://firebase.google.com/docs/auth/web/password-auth
- Firestore web usage: https://firebase.google.com/docs/firestore/query-data/get-data
- Firebase Hosting SPA rewrites: https://firebase.google.com/docs/hosting/full-config
