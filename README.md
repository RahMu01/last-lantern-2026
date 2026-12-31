# The Last Lantern of 2026
Needs Node 18+.

    npm install
    npm run dev
    npm run build      # output in dist/
    npm run preview

Vercel: import the folder, framework Vite.

## Secret close-friend chapter (private)
Real nicknames/photos/messages must NEVER go in this repo or public files.
The player code is generic (`src/secretStory.js`): after the fireworks it
asks `api/secret.js` (serverless) whether the typed nickname matches. The
server hashes the nickname (sha256, trimmed/lowercase) and checks a separate
private Supabase project, returning story text + 1-hour signed photo URLs.
Wrong nickname or unconfigured API = normal story, no hint.

To enable:
1. Create a NEW Supabase project (separate from other apps).
2. Run `supabase/schema.sql` in its SQL editor (tables + private bucket).
3. Upload friend photos/videos to the private `secret-memories` bucket
   (strip EXIF/location first), insert friend/step rows (examples in schema).
4. In Vercel project env vars (server-side only): `SUPABASE_URL`,
   `SUPABASE_SERVICE_ROLE_KEY` (optional `SUPABASE_SECRET_BUCKET`).
5. Redeploy, then test with the real nickname and a wrong one.

Note: anyone who can see a secret photo can screenshot it; this prevents
discovery/guessing/public access, not screenshots.

Done: Vite modules, rocket fireworks (6 styles, trails, bloom, sound), new card, envelope, PNG download, secret story player + server check (needs Supabase provisioning to go live).
Not done: richer city, camera moves, scene state machine, transitions, footsteps/bells audio, rigged model, volume slider.
