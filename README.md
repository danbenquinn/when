# When: You Think About It

A Jackbox-style Christmas party game. The laptop (mirrored to the TV) shows a family photo with its date and the year blanked ("December 25, ____"). Two to eight players guess the year on their phones. Lowest average miss (years off per photo, shown to one decimal) wins.

**Live at https://danbenquinn.github.io/when/** (GitHub repo `danbenquinn/when`, GitHub Pages from `main` / root).

## Where things live

| What | Where |
|---|---|
| Source of truth (edit here) | `DQ/_inbox/claude-outputs/when-game/` in OneDrive |
| Publishing copy (a git repo) | `~/when-game` on whichever Mac is publishing (Mac Studio or office Mac), deliberately **outside** OneDrive; the publish command clones it if missing |
| Photos | `DQ/_inbox/xmas/` (59 JPEGs, 1985–2025, all Dec 24/25). Never uploaded anywhere. |
| Played-photo log | `when-log.json`, written into whatever photo folder is chosen |

## Publishing an update

Edit the files in the DQ folder, then Daniel runs this in Terminal:

```bash
[ -d ~/when-game ] || git clone https://github.com/danbenquinn/when ~/when-game; rsync -a --delete --exclude .git --exclude .DS_Store ~/Library/CloudStorage/OneDrive-UniversityofVirginia/DQ/_inbox/claude-outputs/when-game/ ~/when-game/ && cd ~/when-game && git add -A && git commit -m "update" && git -c credential.helper="store --file=$HOME/Library/CloudStorage/OneDrive-UniversityofVirginia/DQ/DQ-Work/Teaching/github-credential.txt" push
```

Pages updates within a minute or two; reload the page if it still shows the old version.

Lessons learned (2026-12-19):
- **Don't put the game in the classes site** (`-github-site/`). That repo's `.git` is mostly online-only in OneDrive, so git hangs or dies with a "bus error". It's also the student-facing site.
- The push uses the class site's saved fine-grained GitHub token (`DQ-Work/Teaching/github-credential.txt`). Daniel added the `when` repo to that token's access. Agents must never read or print that file. Only pass its path to git as above.
- Claude's cloud workspace can't push to GitHub for this account, so Daniel runs the publish command.

## Files

- `index.html`: the laptop / TV host. It is the referee: it holds all game state, reads the photos, scores, and runs every timer.
- `play.html`: the phone page (the QR code opens `play.html?r=ROOM`).
- `avatars.js`: the eight line-drawing avatars (porcupine, snowman, pizza, beaver, moon, banana, duck, flower).
- `common.js`: networking, browser-made sound effects, constants (year wheel 1980–2026).
- `lib/`: local copies of exifr (**full** build; the lite build can't read these JPEGs and silently falls back to today's date), qrcode-generator and supabase-js. No CDN needed at the party.

## How it works

- **Networking.** A Supabase Realtime *broadcast* channel `when-<ROOM>` on the same project as the Applied Physics 1 exit quiz, using the publishable key. No tables and no SQL. The host broadcasts a public state (screen, players, who submitted, paused) on every change and every 1.5 s. Phones send `join`, `hello`, `draft`, `submit` and `cmd` (`allin`, `pause`, `play`; the host still accepts `next`), and resend until the state confirms them. Photo dates never leave the laptop.
- **Test mode.** Automatic when opened from a file (or with `?mock=1`). "open a test phone" under the QR code opens phone windows that talk to the host via `window.opener` / postMessage (plus a BroadcastChannel). No network needed. To try it without photos, run `useSamples()` in the browser console on the setup screen.
- **Photos.** Choose a folder (Chrome; uses `showDirectoryPicker` so it can write the log). The date comes from EXIF DateTimeOriginal. Each game picks 9 photos, preferring unplayed ones, three per round, shown on the setup screen as thumbnails only (dates and file names deliberately hidden so the host isn't spoiled; the export numbers files oldest to newest). Clicking a thumbnail swaps just that photo (unplayed photos not already swapped out come first); Reshuffle picks a different nine; Open the lobby locks them in. They're logged as played when the game starts. "Clear play history" (two clicks; shown once anything has been played) empties `when-log.json`, for after practice rounds.
- **Flow.** Lobby (QR + 8 slots; the first to join is leader) → leader's "All players are in" → 5 s countdown → Round 1 card → photo + 30 s sand timer (ends early when all submit; un-submitted wheels lock in; a silent phone gets the worst miss on that photo) → timeline reveal (an empty timeline for 2 s, then dots fall in over 1 s, 1 s later the green truth dot, then a 10 s auto-advance with a 5 s warning) → after rounds 1 and 2, a leaderboard ("avg ±7.9 years") → after round 3, drumroll → winner big ("Average: ±7.9 years"), others small and unordered.
- **Pause.** The leader's phone has a pause/play button from the countdown on. A paused game clock freezes every timer and auto-advance.
- **Laptop keys.** F full screen · N skip ahead. (Pause is phone-only, by Daniel's choice.)
- **Version stamp.** Bottom-right of the setup screen. Bump it on every change so Daniel can tell a stale cached copy (GitHub Pages caches up to 10 min; Cmd+Shift+R forces a fresh one).
