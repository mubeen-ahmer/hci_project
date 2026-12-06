# TalkBoard

An Urdu and English picture communication board for non-verbal users, with a PIN-protected caregiver area.

Course project for Applied Human Computer Science (CS3014), FAST-NUCES Chiniot-Faisalabad, Fall 2026.

- **Live app:** https://hci-project-sand.vercel.app/
- **Built with:** React 19, Vite, Zustand, React Router, i18next, dnd-kit, Supabase (Auth, Postgres, Storage)

## Test login

| Email | Password |
|---|---|
| test@ms.pk | 12345678 |

When asked for the caregiver PIN, use the PIN set for this account: `1290`.

You can also try the app without an account: on the first screen choose **Continue without an account**.

## Run the app

### 1. Requirements

- Node.js 20 or newer
- A free Supabase project (https://supabase.com)
- Chrome or Edge (needed for speech). Urdu speech needs an Urdu voice installed on the device.

### 2. Install

```bash
git clone https://github.com/mubeen-ahmer/hci_project.git
cd hci_project
npm install
```

### 3. Set up Supabase

1. Create a Supabase project.
2. In **SQL Editor**, run these files in order. Each one should end with "Success".
   1. `supabase/01_tables.sql`
   2. `supabase/02_security_rls.sql`
   3. `supabase/03_functions.sql`
   4. `supabase/04_storage.sql`
3. In **Authentication → Providers**, keep **Email** on. Turn off **Confirm email** if you want sign-up to sign you in straight away.
4. In **Project Settings → API**, copy the **Project URL** and the **anon public** key.

### 4. Add environment variables

Create a file named `.env.local` in the project folder:

```
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

This file is not committed to GitHub. Never use the `service_role` key in the app.

### 5. Start

```bash
npm run dev
```

Open the address shown in the terminal (usually http://localhost:5173).

Other commands: `npm run build` makes a production build, and `npm run preview` serves that build.

## Try the three core tasks

1. **Set up (T1):** create an account, then finish the four setup steps: role and language, profile, caregiver PIN, touch check.
2. **Speak a message (T2):** on the board, tap **Drink**, then **Water**. Each symbol is spoken when tapped. Press **Show** to see the message full screen. The red bar at the bottom speaks an emergency phrase in one tap.
3. **Add a symbol (T3):** tap the gear icon, enter the PIN, open **Edit boards → Add symbol**, choose a photo, name it and save.

To see the offline state, turn the network off in the browser's DevTools.

## Who built what

| Roll Number | Name | Contribution |
|---|---|---|
| 24F-3024 | Moiz-Ul-Islam (Group Leader) | Figma design and report writing |
| 24F-0604 | Mubeen Ahmer | Front end, back end, database and authentication |
| 24F-0709 | Irtiza Ahmad | Figma design and report writing |

## Project structure

```
src/pages/       one file per screen
src/components/  shared UI components (buttons, fields, dialogs, symbol cards)
src/store/       app state (auth, boards, message, UI)
src/lib/         Supabase calls, speech, offline cache, PIN, helpers
src/i18n/        English and Urdu text
src/styles/      design tokens and styles from the Figma design system
supabase/        database tables, security rules, functions and storage
```

More detail on screens, routes and states is in `PROJECT_INFO.md`.