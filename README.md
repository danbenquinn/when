# When: You Think About It — prototype

- **index.html**: the laptop / TV screen. Open it in Chrome.
- **play.html**: the phone page (the QR code opens it).
- avatars.js, common.js, lib/: shared code, plus local copies of exifr, qrcode and supabase-js (no CDN needed at the party).

## Try it now (test mode, no network)
Double-click index.html in Chrome → "Try with sample photos" (or "Choose photo folder") → "Open the lobby" → click "open a test phone" under the QR code once per player. Each tab is a phone.

## Photo folder
One folder of photos (9 or more; subfolders are fine). Each game picks 9 at random, three per round, preferring ones not yet played. Export from Photos as JPEG. The game reads each photo's date from the file and shows it on the TV with the year blanked ("December 24, ____"). The setup screen flags any photo without a date. It writes `when-log.json` into that folder to track which photos have been played.

Players guess the year on a single wheel; the score is total years off, lowest wins.

## Keys on the laptop
F full screen · N next · P or space pause / play (backups for the leader's phone).

## Real phones
Phones need a public https copy of these files (e.g. your GitHub Pages site). Opened from https, the game uses your Supabase project's Realtime broadcast automatically: no tables, no setup. Photos and answers never leave the laptop.
