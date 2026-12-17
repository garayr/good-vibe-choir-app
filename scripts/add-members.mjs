#!/usr/bin/env node
/**
 * Adds choir members to the app's member list in one go.
 *
 * 1. Put one email address per line in a file, e.g. members.txt
 *    (a CSV exported from a spreadsheet works too: the first column with an @ is used).
 * 2. Run, from the app folder:
 *
 *      node scripts/add-members.mjs members.txt
 *
 * It needs two settings in your .env file (see SETUP.md):
 *    EXPO_PUBLIC_SUPABASE_URL
 *    SUPABASE_SERVICE_ROLE_KEY   <- secret! never put it in the app or share it
 *
 * Members already on the list are skipped. Nobody is emailed by this script.
 */
import { readFileSync, existsSync } from 'node:fs';

function loadEnv() {
  if (!existsSync('.env')) return;
  for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

loadEnv();
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const file = process.argv[2];

if (!url || !serviceKey) {
  console.error('Missing EXPO_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env (see SETUP.md).');
  process.exit(1);
}
if (!file || !existsSync(file)) {
  console.error('Usage: node scripts/add-members.mjs members.txt');
  process.exit(1);
}

const emails = [
  ...new Set(
    readFileSync(file, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.split(/[,;\t]/).find((cell) => cell.includes('@')))
      .filter(Boolean)
      .map((e) => e.trim().replace(/^["']|["']$/g, '').toLowerCase()),
  ),
];

console.log(`Adding ${emails.length} member(s)...`);
let added = 0;
let skipped = 0;
let failed = 0;

for (const email of emails) {
  const res = await fetch(`${url}/auth/v1/admin/users`, {
    method: 'POST',
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, email_confirm: true }),
  });
  if (res.ok) {
    added++;
    console.log(`  added    ${email}`);
  } else {
    const body = await res.json().catch(() => ({}));
    const msg = (body.msg || body.message || body.error_description || '').toString();
    if (res.status === 422 && /already/i.test(msg)) {
      skipped++;
      console.log(`  exists   ${email}`);
    } else {
      failed++;
      console.log(`  FAILED   ${email}: ${msg || res.status}`);
    }
  }
}

console.log(`\nDone. Added ${added}, already there ${skipped}, failed ${failed}.`);
