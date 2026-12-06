<!-- talkboard/PROJECT_INFO.md -->
# Talk Board: Project Information (for the Phase 4 report)

This file holds the facts about the app so the report sections can be filled quickly. Status values are what was built; confirm each one in your own demo run before writing "Working" in the report.

## 1. Overview

- **App:** Talk Board, an adaptive Urdu and English communication board for non-verbal users (CS3014, Phase 4).
- **Users:** the person who communicates (taps symbols, speaks) and the caregiver (sets up, edits boards, reviews usage).
- **Platform and frame size:** mobile-first web app and installable PWA. The phone layout is centred at a maximum width of 502 px to match the Phase 3 frames. From 768 px up (tablets, desktop) a wider layout is used: container up to 1100 px, larger type, 3 to 4 symbol columns, a larger message pad, larger emergency buttons and 4 or 5 columns on the place and emergency boards (`src/styles/responsive.css`).
- **Languages:** English (LTR) and Urdu (RTL). Language is saved on the profile and remembered on the device.

### Changes since Phase 3 (Section 1)

- Added guest mode: the app can be used without an account and without internet. Setup, boards, settings and the caregiver PIN stay on the device. Features that need the server (usage history, photo symbols) ask the user to sign in.
- Added a caregiver account (email and password) with Supabase. Phase 1 said no cloud accounts. Boards, custom symbols, usage and settings are now stored in the account, with an offline cache on the device.
- Privacy line changed from "stays on this device" to "stored privately in your account".
- Added designs and code for states missing in Phase 3: no internet, server error, session expired, wrong or locked PIN, camera permission denied.
- Calibration result now scales button sizes in the app.
- Splash button label changed from "Fresh Start" to "Get started".

## 2. Technology stack (Section 7.2)

| Part | Choice |
|---|---|
| Front end | React 18+ with JavaScript, Vite |
| Routing | React Router |
| Styling | Hand-written CSS with design tokens from the Figma Style Guide |
| State | Zustand |
| Language and RTL | i18next, react-i18next, `dir` and `lang` set on `<html>` |
| Drag and drop | dnd-kit (core, sortable, utilities) |
| Speech | Web Speech API (speech synthesis) |
| Offline | vite-plugin-pwa (service worker) and a local cache (localStorage) |
| Back end | Supabase (Auth, Postgres, Storage, RPC functions) |
| Hosting | Vercel (optional) |
| Fonts | Inter and Noto Naskh Arabic (Google Fonts, credit in references) |
| Icons | Inline SVG icons in `src/components/Icons.jsx` (credit the source if taken from an icon set) |

## 3. Design tokens (Section 2)

- Text `#172D42`, accent `#175CD3`, selected surface `#EAF2FF`, emergency `#9D2424` on `#FFF0EE`. Full values are in `src/styles/tokens.css`.
- High-contrast mode swaps tokens through `<html data-contrast="high">`.
- Type: Inter for English, Noto Naskh Arabic for Urdu.
- Targets: symbol card 176 × 144 px, emergency button 108 × 58 px, no touch target under 44 px. Calibration multiplies card and button sizes through `--scale` (1.0 to 1.45).

## 4. Screens and routes (Section 4)

| Screen | Route | Guard | Core task |
|---|---|---|---|
| Splash | `/` | none | T1 |
| Sign in / Create account | `/auth` | none | T1 |
| Role and language | `/setup/role` | signed in | T1 |
| Profile setup | `/setup/profile` | signed in | T1 |
| Create caregiver PIN | `/setup/pin` | signed in | T1 |
| Calibration (touch check) | `/setup/calibration` | signed in | T1 |
| Home board | `/board` | signed in, setup done | T2 |
| Place / category picker | `/categories` | signed in, setup done | T2 |
| Sub-board (drinks, food) | `/board/:boardKey` | signed in, setup done | T2 |
| Emergency board | `/emergency` | signed in, setup done | T2 |
| Caregiver PIN | shown in place of any `/caregiver/*` page | PIN gate | T3 |
| Caregiver dashboard | `/caregiver` | PIN gate | T3 |
| Board editor | `/caregiver/editor` | PIN gate | T3 |
| Add symbol (camera, crop, save) | `/caregiver/add-symbol` | PIN gate | T3 |
| Usage history | `/caregiver/history` | PIN gate | extra |
| Settings | `/caregiver/settings` | PIN gate | extra |
| Not found | `*` | none | state |

Map these to the S-01 to S-17 IDs from the Phase 2 sitemap when writing Section 4.

## 5. Core tasks

- **T1 First-time setup:** Splash → Sign up / Sign in → Role and language → Profile → Create caregiver PIN → Calibration → Home board.
- **T2 Build and speak a message:** Home board → tap a symbol (each tap starts a new message; a symbol that opens a sub-board is replaced by the sub-board choice; the message box supports clear with undo and drag to reorder words; Show opens the message full screen on both the home board and the sub-boards) → the message is spoken automatically as soon as a symbol is tapped. Context picker changes which board opens first. Emergency bar is on every board screen and speaks at once, offline too. "Show" opens a full-screen large text view.
- **T3 Caregiver adds a custom symbol:** Gear icon → PIN → Dashboard → Edit boards → Add symbol → Camera or gallery → Crop → Name and board → Save.

## 6. Validation rules and exact messages

| Field | Rule | Message |
|---|---|---|
| Email | valid format | Enter a valid email, like name@example.com. |
| Password | at least 8 characters | Use at least 8 characters. |
| Confirm password | equals password | The two passwords do not match. |
| User name | required, 30 characters max | Please enter a name. |
| Symbol photo | required, under 15 MB before crop | Add a photo first. / This photo is larger than 15 MB. Choose a smaller one. |
| Symbol name | required, 30 characters max | Enter a name for this symbol. |
| PIN | exactly 4 digits, entered twice, created during setup (step 3 of 4) | The PINs did not match. Create your PIN again. |
| Wrong PIN | 5 wrong tries lock the PIN for 30 seconds | Wrong PIN. Tries left: N. / Too many wrong tries. Try again in N seconds. |
| Board size | 24 symbols per board, 12 boards per user | This board is full. Remove a symbol first. |

All validation is repeated on the server (see section 9), so the app alone is never trusted.

## 7. State coverage (Section 5)

| Situation | What the user sees | Way forward |
|---|---|---|
| Loading | Spinner block ("Loading…") on boards, editor, history | Wait; screens never stay blank |
| Empty | Empty board, empty editor board, empty usage history | Button to open caregiver area or add a symbol |
| First use | Setup flow T1 | Step labels "Step 1 of 4" to "Step 4 of 4" |
| No internet | Banner "You are offline. Your boards still work."; offline dialog when a photo upload needs the network; "Back online" toast with automatic sync | Keep using boards; changes upload when online |
| Server error | Error block or message "Something went wrong on our side…" | Try again button |
| Session expired | Dialog "Session expired" | "Sign in again" |
| Permission denied | Camera dialog "Camera is off" | Try again, or choose from gallery |
| Wrong or locked PIN | Message under the keypad with tries left or seconds left | Retry after the lock |
| No speech voice | Toast: no voice found for the chosen language | Install a voice; Urdu offline dialog in Settings |
| Guest (no account) | "Sign in to use this" on Usage history and Add symbol | Sign in button; the dashboard has "Sign in or create account" |
| Not found | "Page not found" | Go to board |

Confirmations and undo: delete symbol (confirm dialog, then Undo toast), leave editor with unsaved changes (confirm dialog), sign out (confirm dialog), clear message (Undo toast), saved settings (success dialog).

## 8. Feature status (Section 7.3)

| Feature | Screens | Back end | Notes |
|---|---|---|---|
| Sign up, sign in, sign out | Auth, Dashboard | Yes | Supabase Auth, email and password |
| Setup flow and profile | Role, Profile | Yes | Profile row created automatically for each new user |
| Calibration that resizes buttons | Calibration | Yes | Result stored in `calibration_results`, scale saved on profile |
| Message box (new message per tap, one clear button with undo, reorder words, fixed height set in Settings: small, medium or large) and automatic speech on tap | Home, sub-boards | No | Local state |
| Speech in English and Urdu, spoken on tap, with a mute / unmute toggle (saved on the device; muted shows in amber, because red is reserved for emergency) | Home, sub-boards, Emergency | No | Needs a device voice. Emergency buttons always speak, even when muted |
| Emergency bar and board | all board screens | No | Fixed phrases, work offline |
| Place picker and sub-boards | Categories, Context board | Yes | Boards loaded per user |
| RTL layout and language switch | all | Yes | Saved on profile |
| High-contrast mode | Settings | Yes | Saved on profile |
| Caregiver PIN | PIN | Yes | Hash and lock-out on the server |
| Board editor (drag between boards, delete confirm) | Editor | Yes | Saved through `save_boards` |
| Add custom symbol with photo | Add symbol | Yes | Private storage bucket |
| Usage history | History | Yes | Weekly counts from logged speaks |
| Offline cache and sync | all | Yes | Boards, profile and usage wait locally, then sync |
| Guest mode (no account, no internet needed) | Splash, setup, boards, Settings, PIN | No | Data stays on the device. Usage history and photo symbols need an account |
| Installable PWA | all | No | Service worker through vite-plugin-pwa |

Not built (deferred): first-launch tutorial overlay (FR-25) and a calibration history chart.

## 9. Back end (Section 7.6)

### Functions and calls

| Endpoint / function | Method | Purpose | Screen |
|---|---|---|---|
| `auth.signUp`, `auth.signInWithPassword`, `auth.signOut` | Supabase Auth | Caregiver account and session | Auth, Dashboard |
| `profiles` | select, insert, update | Role, language, name, age group, contrast, button scale, setup flag | Setup, Settings |
| `calibration_results` | insert | Store each touch check | Calibration |
| `rpc set_pin(p_pin)` | RPC | Create the 4-digit PIN (hashed with bcrypt on the server) | PIN |
| `rpc verify_pin(p_pin)` | RPC | Check the PIN, count attempts, lock for 30 seconds after 5 wrong tries | PIN |
| `boards` (with symbols) | select | Load the user's boards | Home, Editor |
| `rpc save_boards(p_boards)` | RPC | Validate and save all boards and symbols in one step | Editor, Add symbol |
| `storage symbol-photos` | upload, signed URL | Store and show custom symbol photos | Add symbol, boards |
| `usage_events` | insert | Log each spoken symbol | Home, Emergency |
| `rpc weekly_usage(p_week_start, p_tz)` | RPC | Weekly counts, top 50 symbols | History |

### Tables

| Table | Main fields | Purpose |
|---|---|---|
| `profiles` | id, role, age_group, language, display name, high_contrast, button_scale, setup_complete | One row per user |
| `pin_codes` | user_id, pin_hash, attempts, locked_until | Caregiver PIN and lock-out |
| `calibration_results` | user_id, accuracy, avg_ms, misses, button_scale | Touch check history |
| `boards` | user_id, key, name_en, name_ur, context, kind | Boards |
| `symbols` | board, label_en, label_ur, phrase_en, phrase_ur, icon, image path | Built-in and custom symbols |
| `usage_events` | user_id, symbol_label, symbol_label_ur, time | Spoken symbol log |

Exact column names are in `supabase/01_tables.sql`.

### Guest mode

- Guests make no Supabase calls: profile, boards, settings and the PIN are kept in the browser's local storage on the device. Spoken symbols are not recorded, so there is no usage history.
- The guest PIN is stored as a salted SHA-256 hash and checked on the device (5 wrong tries lock it for 30 seconds). This is weaker than the server check used for accounts.
- Guest data is not moved into an account when the user signs in. Clearing the browser data deletes it.

### Security

- Row-level security on every table: a user can only read and write their own rows.
- PIN is hashed and checked on the server; the app never sees the hash.
- `save_boards` rejects bad data (limits, invalid image paths outside the user's own folder).
- Photos live in a private bucket: JPEG only, 2 MB limit, each user restricted to their own folder, shown through signed links.
- Only the public URL and anon key are in the front end, loaded from environment variables. No secrets are in the repository.

## 10. Requirements and Phase 5 hints (Section 8)

- Targets to test in Phase 5: time to first spoken message for a new user, taps to speak an emergency phrase (1 tap), accuracy and time of the touch check, caregiver adds a symbol without help.
- **Touch check method:** 10 circles (64 px) appear one at a time at fixed positions across the test area. The user taps each as soon as it appears. A tap outside the circle counts as a miss. Accuracy = taps on a circle ÷ all taps, so 0 misses = 100%, 1 = 91%, 2 = 83%, 5 = 67%, 10 = 50%. Average time to hit is also recorded.
- **Button size from accuracy:** 90% or more: standard (1.00). 70 to 89%: comfortable (1.15). 50 to 69%: large (1.30). Below 50%: extra large (1.45). Stored in `calibration_results` (accuracy, avg_ms, misses, button_scale) and on the profile.

## 11. AI and credits (Section 1 declaration)

- Generative AI (Claude) was used to plan features and to write the React code and SQL. The team reviewed and tested the output. Declare the tool, purpose and prompts in Section 1.
- Credit Google Fonts (Inter, Noto Naskh Arabic) and the icon source in the references.

## 12. HCI and accessibility checks (for Sections 2 and 5)

Checked in the code and styles. Screen reader and real-user testing are still to be done in Phase 5.

| Principle | How the app follows it |
|---|---|
| Touch targets | Nothing interactive under 44 px; the switch hit area is extended to 44 px; calibration scales buttons up to 1.45 times |
| Contrast (WCAG AA, 4.5:1 for text) | Secondary text 5.9:1 on white; white on the blue accent 6.0:1; accent on selected surface 5.3:1; emergency red on its surface 7.0:1; white on the amber muted button 5.4:1; high-contrast mode raises all of these |
| Not colour alone | Muted state also changes the icon and label (Mute / Unmute); selected items show a check mark; errors show an icon and text |
| Consistent meaning of colour | Red only means emergency; amber means muted or caution; blue means primary action |
| Visibility of system status | Offline banner, loading states, "Saved" messages, toasts, spoken feedback on every tap |
| Error prevention and recovery | Confirm dialogs for delete, leave and sign out; Undo after clearing the message; clear messages that say what to do next |
| Recognition over recall | Every button has a text label, except the clear button, which has an X icon, a tooltip and an accessible name |
| Flexibility | Message box size, high contrast, button size from the touch check, mute, English and Urdu with right-to-left layout, phone and tablet layouts |
| Keyboard and focus | Visible focus ring on every control; Escape closes dialogs and the full-screen view |
| Motion and zoom | Reduced-motion setting respected; page zoom is not blocked |
| Forms | Labelled fields, correct input types and autocomplete values, inline validation messages |