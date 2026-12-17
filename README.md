# The Good Vibe Choir members' app (prototype)

A phone app for choir members, built with Expo (React Native), so one codebase runs on iPhone and Android.

Members pick their location, then a song, and see that song's sheet music and practice tracks. Every location has a button for its WhatsApp group.

## Try it on your phone

1. Install Node.js (version 20 or later) on your computer.
2. Install the free **Expo Go** app on your phone (App Store or Google Play).
3. In this folder, run:
   ```bash
   npm ci
   npx expo start
   ```
4. Scan the QR code shown in the terminal. Use the Camera app on iPhone, or Expo Go on Android. Your phone and computer must be on the same Wi-Fi.

If your phone can't connect, run `npx expo start --tunnel` instead.

You can also run `npx expo start --web` to open it in a browser.

## Members-only sign-in

The app opens on a sign-in screen. Members get a 6-digit code by email, and only emails on your member list work. Songs, sheet music and recordings are kept online in a private store that only signed-in members can reach.

Until the online part is set up, the app runs in **demo mode**: any email works with the code `123456`, and placeholder songs show. **See [SETUP.md](SETUP.md) for the step-by-step setup.**

## What is placeholder content

| What | Where to change it |
| --- | --- |
| WhatsApp group links (one per location) | `src/data/locations.ts` → `whatsappUrl` |
| Songs, sheet music, practice tracks and which choirs learn them | Online in Supabase (see SETUP.md). Demo songs: `src/data/demo-songs.ts` |
| Member list | Online in Supabase (see SETUP.md) |
| Brand colours (taken from the choir logo) | `src/theme/index.ts` |
| App icon and splash screen | `assets/images/` and `app.json` |

While a WhatsApp link is still the placeholder, the button shows a "link coming soon" note instead of opening WhatsApp. If a song has no PDF or recordings yet, the song screen says so.

Locations, venues, rehearsal times and leaders come from the public pages of thegoodvibechoir.com (December 2026).

## Next steps for a real release

- Follow SETUP.md to connect the member list and upload the real music.
- Build and publish with EAS: `npx eas-cli@latest build` and `npx eas-cli@latest submit`. This needs an Apple Developer account ($99/year) and a Google Play account ($25 once).

## Share a preview that works anytime (Expo Go)

This publishes the app to your Expo account, so people can open it in Expo Go without your computer running. It's free.

One-time setup, in the app folder:

```
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest update:configure
```

Then, each time you want to share the latest version:

```
npm run share
```

At the end it prints an **EAS Dashboard** link. Open it, click **Preview**, and you'll see a QR code. Anyone with Expo Go can scan it.
