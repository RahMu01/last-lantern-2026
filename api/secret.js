// Server-side secret nickname check (Vercel serverless function).
//
// Privacy design:
// - Real nicknames, photos and messages live ONLY in a separate private
//   Supabase project (private storage bucket + RLS-locked tables, see
//   supabase/schema.sql). Nothing private is in this repo or the client.
// - The client sends the typed nickname here; we hash it (sha256 of the
//   trimmed, lowercased nickname) and look the hash up with the service
//   role key, which exists only in Vercel environment variables.
// - On a match we return story text plus short-lived signed URLs (1 hour)
//   for that friend's photos/videos only.
// - Wrong nickname, missing env, or any error => the same generic 404, so
//   the site behaves exactly like the normal version and gives no hint.
// - Note: anyone who can see a secret photo can screenshot it. This stops
//   discovery/guessing/public access, not screenshots.

import { createHash } from 'node:crypto';

const BUCKET = process.env.SUPABASE_SECRET_BUCKET || 'secret-memories';
const SIGNED_URL_SECONDS = 60 * 60;

// Basic rate limit: max 10 failed tries per IP per 10 minutes.
// In-memory, so it resets when the serverless instance recycles — it slows
// guessing down; it is not a hard guarantee. For stronger limits, move this
// counter into Supabase or an edge rate-limit service later.
const failures = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const hits = (failures.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  failures.set(ip, hits);
  return hits.length >= 10;
}
function noteFailure(ip) {
  const hits = failures.get(ip) || [];
  hits.push(Date.now());
  failures.set(ip, hits);
}

const notFound = (res) => res.status(404).json({ ok: false });

export default async function handler(req, res) {
  if (req.method !== 'POST') return notFound(res);

  const url = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return notFound(res); // not provisioned yet: normal flow

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (rateLimited(ip)) return notFound(res);

  let nickname = '';
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    nickname = String((body && body.nickname) || '').trim().toLowerCase();
  } catch {
    return notFound(res);
  }
  if (!nickname || nickname.length > 64) return notFound(res);

  const hash = createHash('sha256').update(nickname).digest('hex');
  const headers = key.startsWith('sb_')
    ? { apikey: key }
    : { apikey: key, authorization: `Bearer ${key}` };

  try {
    const friendRes = await fetch(
      `${url}/rest/v1/secret_friends?nickname_hash=eq.${hash}&select=id,display_name,letter_lines,letter_bg_paths&limit=1`,
      { headers }
    );
    let friends;
    if (!friendRes.ok) {
      const retry = await fetch(
        `${url}/rest/v1/secret_friends?nickname_hash=eq.${hash}&select=id,display_name,letter_lines&limit=1`,
        { headers }
      );
      if (!retry.ok) return notFound(res);
      friends = await retry.json();
    } else {
      friends = await friendRes.json();
    }
    if (!Array.isArray(friends) || !friends.length) {
      noteFailure(ip);
      return notFound(res);
    }
    const friend = friends[0];

    const stepsRes = await fetch(
      `${url}/rest/v1/secret_steps?friend_id=eq.${friend.id}` +
        `&select=month,title,body,storage_path,media_type,zoom_scale,zoom_origin&order=sort.asc`,
      { headers }
    );
    let rows;
    if (!stepsRes.ok) {
      // Older schema without zoom columns: retry with the original select.
      const retry = await fetch(
        `${url}/rest/v1/secret_steps?friend_id=eq.${friend.id}` +
          `&select=month,title,body,storage_path,media_type&order=sort.asc`,
        { headers }
      );
      if (!retry.ok) return notFound(res);
      rows = await retry.json();
    } else {
      rows = await stepsRes.json();
    }
    if (!Array.isArray(rows) || !rows.length) return notFound(res);

    const steps = [];
    for (const row of rows) {
      let signedUrl = null;
      if (row.storage_path) {
        const signRes = await fetch(
          `${url}/storage/v1/object/sign/${BUCKET}/${row.storage_path}`,
          {
            method: 'POST',
            headers: { ...headers, 'content-type': 'application/json' },
            body: JSON.stringify({ expiresIn: SIGNED_URL_SECONDS }),
          }
        );
        if (signRes.ok) {
          const signed = await signRes.json();
          if (signed && signed.signedURL) signedUrl = `${url}/storage/v1${signed.signedURL}`;
        }
      }
      steps.push({
        month: row.month || '',
        title: row.title || '',
        text: row.body || '',
        url: signedUrl,
        type: row.media_type === 'video' ? 'video' : 'image',
        zoom: row.zoom_scale ? Number(row.zoom_scale) : null,
        origin: row.zoom_origin || null,
      });
    }

    const letterBg = [];
    const bgPaths = Array.isArray(friend.letter_bg_paths) ? friend.letter_bg_paths : [];
    for (const path of bgPaths) {
      if (!path) continue;
      const signRes = await fetch(`${url}/storage/v1/object/sign/${BUCKET}/${path}`, {
        method: 'POST',
        headers: { ...headers, 'content-type': 'application/json' },
        body: JSON.stringify({ expiresIn: SIGNED_URL_SECONDS }),
      });
      if (signRes.ok) {
        const signed = await signRes.json();
        if (signed && signed.signedURL) letterBg.push(`${url}/storage/v1${signed.signedURL}`);
      }
    }

    return res.status(200).json({
      ok: true,
      name: friend.display_name || '',
      steps,
      letter: Array.isArray(friend.letter_lines) ? friend.letter_lines : [],
      letterBg,
    });
  } catch {
    return notFound(res);
  }
}
