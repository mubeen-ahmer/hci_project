<!-- talkboard/README.md -->
# Talk Board

Urdu and English communication board for non-verbal users. React + Vite + Supabase.

## 1. Requirements

- Node.js 20 or newer
- A free Supabase project (https://supabase.com)

## 2. Install

New project:

```bash
npm create vite@latest talkboard -- --template react
cd talkboard
npm install
npm install react-router-dom zustand i18next react-i18next @supabase/supabase-js @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
npm install -D vite-plugin-pwa
rm -rf src/assets src/App.css src/index.css public/vite.svg
mkdir -p src/components src/pages src/lib src/store src/hooks src/i18n src/styles supabase
```

Cloned repository: run `npm install` only.

## 3. Put the files in place

The first line of every file says where it goes. Final layout:

```
talkboard/
  index.html            vite.config.js        vercel.json        .env.local
  public/favicon.svg
  src/main.jsx          src/App.jsx
  src/components/       Button, Field, Dialog, Toast, Notice, OfflineBanner, StateBlock, Switch,
                        SegmentedChoice, PinPad, SymbolCard, SymbolIcon, SentenceStrip,
                        EmergencyBar, SoundToggle, CameraCapture, LoginRequired, Screen, CropView, Icons, RouteGuards
  src/pages/            17 *Page.jsx files
  src/lib/              ids, guest, cache, supabaseClient, errors, pin, weeks, calibration, boardText,
                        emergency, defaultBoards, speech, api, usageQueue
  src/store/            useAuthStore, useBoardStore, useMessageStore, useUiStore
  src/hooks/            useOnlineSync, useSpeak
  src/i18n/             index.js, en.js, ur.js
  src/styles/           tokens.css, base.css, components.css, screens.css, responsive.css
  supabase/             01_tables.sql, 02_security_rls.sql, 03_functions.sql, 04_storage.sql
```

Replace the Vite defaults: `index.html`, `vite.config.js` and `src/main.jsx`. Delete the old `src/App.jsx` and use the new one.

## 4. Supabase setup

1. Create a project. Wait until it finishes starting.
2. Open **SQL Editor** and run these files one at a time, in order. Each should end with "Success":
   1. `supabase/01_tables.sql`
   2. `supabase/02_security_rls.sql`
   3. `supabase/03_functions.sql`
   4. `supabase/04_storage.sql`
3. Open **Authentication → Providers**, keep **Email** enabled. For development, turn off **Confirm email** so sign-up signs you in straight away. Turn it back on before the final demo only if you want the confirmation flow.
4. Open **Storage** and check that a private bucket named `symbol-photos` exists (created by `04_storage.sql`).
5. Open **Project Settings → API** and copy the **Project URL** and the **anon public** key.

## 5. Environment variables

Create `.env.local` in the project root:

```
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

Never commit this file. Never use the `service_role` key in the app. Restart `npm run dev` after changing it.

## 6. Run

```bash
npm run dev
```

Open the printed address. Phone layout is up to 502 px wide; from 768 px up the tablet and desktop layout is used. Resize the window to see both.

Use **Chrome or Edge** for speech. Urdu speech needs an Urdu voice installed on the device.

## 7. First run checklist

1. Create an account, then complete setup: role and language, profile, caregiver PIN, touch check.
2. On the board, tap a symbol (it is spoken straight away), try the **Mute** button, then try an emergency button.
3. Open the caregiver area (gear icon), enter the PIN you created in setup, then add a custom symbol with a photo.
4. Turn the network off in DevTools to check the offline banner and offline messages.
5. Guest mode: on the first screen choose **Continue without an account**. Setup, boards, settings and the PIN work with no internet. **Usage history** and **Add symbol** ask you to sign in.

## 8. Deploy (optional, for the live app link)

1. Push the project to GitHub (`.env.local` stays out of the repo).
2. Import the repo in Vercel (framework: Vite).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Settings → Environment Variables** before the first deploy. They are baked in at build time, so redeploy after changing them.
4. In Supabase, open **Authentication → URL Configuration** and add the Vercel address as the **Site URL**.

## 9. Test login

Add your own test account here before submission: `email` / `password`.

## 10. Who built what

Add the three members and their Phase 4 contributions here.