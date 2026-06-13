# Novaterra REMS — Mobile

React Native companion app for the `novaterra-rems-hub` dashboard. Built with
Expo SDK 52, expo-router, NativeWind v4, and Supabase.

## Features (MVP)

- Email/password auth (Supabase) with session persisted in **expo-secure-store**
- Dashboard: stat cards (My Leads, Total Leads, Tours Today, Deals)
- Leads: search, status chips, infinite scroll, tap-to-call / WhatsApp / Email
- Properties: tabs for Resale / Broker / Projects, image carousel, share
- Tours: grouped by Today / Upcoming / Past
- **In-app notifications** — realtime via Supabase channel, unread badge on tab
  bar and header bell
- **Push notifications** — Expo Push, fanned out by the `push-proxy` service on
  Coolify (see `../push-proxy/`)
- Profile: toggle push, sign out

## Getting started

1. **Fill in env-style values** in `app.json` → `expo.extra`:
   - `supabaseUrl` — same URL as the web app
   - `supabaseAnonKey` — same anon key as the web app
   - `pushProxyUrl` — your deployed push-proxy URL (only used for sanity logs)
   - `eas.projectId` — created automatically on first `eas init`

2. **Apply migrations** in `../novaterra-rems-hub/supabase/migrations/`:
   - `086_user_push_tokens.sql`
   - `087_push_notifications_trigger.sql` (edit the two `ALTER DATABASE`
     lines first to point at your push-proxy URL + secret)

3. **Deploy push-proxy** to Coolify — see `../push-proxy/README.md`.

4. **Install and run:**
   ```bash
   npm install
   npx expo start
   ```
   Scan the QR with Expo Go to try it instantly. Push notifications require a
   development build (Expo Go no longer receives remote push):
   ```bash
   npx expo install expo-dev-client
   eas build --profile development --platform android
   ```

## Project layout

```
app/
  _layout.tsx                # providers + route gate + push-tap handler
  (auth)/login.tsx
  (tabs)/
    _layout.tsx              # bottom tab bar
    index.tsx                # Dashboard
    leads/{index,[id]}.tsx
    properties/{index,[id]}.tsx
    tours/index.tsx
    notifications/index.tsx
    profile/index.tsx
src/
  lib/{supabase,push,theme,queryClient}.ts
  contexts/AuthContext.tsx
  hooks/{use-dashboard,use-leads,use-properties,use-tours,use-notifications}.ts
  components/{ScreenHeader,StatCard,EmptyState}.tsx
```

## Verification checklist

- [ ] Sign in with a dashboard account; session persists across cold restart.
- [ ] Dashboard counts roughly match the web `/dashboard` for the same user.
- [ ] Leads list paginates and the status chips filter correctly.
- [ ] Insert a row into `notifications` for your user — it appears in the
      Notifications screen within ~1s and the bell badge increments.
- [ ] Toggle the Push switch in Profile → row appears in `user_push_tokens`.
- [ ] `curl` the push-proxy with your `user_id` → device receives a push.
- [ ] Tap a push from the system tray → app opens to the linked screen.
