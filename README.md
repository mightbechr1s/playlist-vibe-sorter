# Playlist Vibe Sorter

A local browser extension that sorts your own Spotify playlist **in place** into vibe buckets (default: in my feels → down bad → kpop), keeping every artist's tracks grouped together and alphabetical inside each bucket.

- Works inside the Spotify web player on `open.spotify.com` — no account setup, no server, no third-party service.
- Nothing leaves your browser: the extension talks only to Spotify's own endpoints using your existing logged-in session, and stores its settings in `localStorage` on `open.spotify.com`.
- No `permissions`, no `host_permissions`, no background worker, no remote code.

## Install

### Chrome / Edge (from source)

1. Download or clone this folder.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and pick the `extension/` folder.
5. Pin **Playlist Vibe Sorter** if you want it in the toolbar.

### Chrome / Edge (release archive)

1. Run `node scripts/build.mjs` (or grab the zip from Releases).
2. Unzip `playlist-vibe-sorter-chrome-<version>.zip` anywhere permanent.
3. `chrome://extensions` → **Developer mode** → **Load unpacked** → pick the unzipped folder.

The Chrome Web Store accepts the same zip if the listing is ever published.

### Firefox (128+)

1. Run `node scripts/build.mjs`.
2. Open `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on** and choose `dist/firefox/manifest.json`.

For a permanent install, submit `playlist-vibe-sorter-firefox-<version>.zip` to addons.mozilla.org as a self-distributed or listed add-on (requires a free AMO developer account).

## Setup guide (in-ext)

Open any playlist on `open.spotify.com`. A green **Sort** pill sits bottom-right. Click it (or press `Alt`+`Shift`+`S`) to open the panel.

1. **Open a playlist.** The panel loads the playlist on the current page automatically. Every playlist you load is remembered in the dropdown at the top; select another to switch, or **Open** to jump to it on Spotify.
2. **Edit buckets.** Open **Buckets & order**. Rename a bucket inline, use `↑`/`↓` to reorder, `×` to remove, or type a name and press **Add** (up to 12). Bucket order top-to-bottom is the sort order.
3. **Assign artists.** Every track's primary artist appears in the list with its track count. Pick a bucket from its dropdown. Unassigned artists are highlighted amber and block sorting. Use the filter and **Assign all unassigned** to speed things up.
4. **Sort.** Press **Sort playlist**. The **Live moves** panel shows each artist group landing in order, with a progress bar. Keep **Refresh Spotify view when done** ticked and the page reloads to show the result. The extension fetches the playlist back and verifies every position before reporting success.
5. **Undo if needed.** Wrong order? Press **Undo (N)**. The last 3 pre-sort orders per playlist are kept, newest first — each Undo restores the most recent backup and removes it from the stack.
6. **Move or hide the panel.** Drag the header to reposition it (the position is remembered). `Esc` or `×` closes it; `Alt`+`Shift`+`S` toggles it.

### Presets

- **Export preset** downloads `playlist-vibe-sorter-preset.json` with your bucket names/order and all artist mappings.
- **Import preset** reads that file back, asks for confirmation, then replaces buckets and mappings.
- A preset can be shared directly — anyone with the extension can import it.

### Multi-playlist

The dropdown remembers every playlist you've loaded (up to 50). Selecting one loads it without leaving the page, and Sort/Undo act on that playlist by ID. Each playlist keeps its own undo stack. The page only auto-refreshes when the sorted playlist is the one currently open.

## Safety

| Surface | What it does |
|---|---|
| Permissions | None requested. Content script runs only on `https://open.spotify.com/*` |
| Network | `open.spotify.com/api/server-time`, `/api/token`, and `api-partner.spotify.com/pathfinder/v2/query` — Spotify's own web-player API, using your existing session cookies |
| Token | Minted from Spotify's own TOTP flow, held only in memory, never stored, logged, or sent elsewhere |
| Storage | `localStorage` on `open.spotify.com` only: buckets, artist map, preset-related state, playlist list, panel position, up to 3 undo backups per playlist, and local support/nudge state. Every read is size-capped and validated |
| Execution | No remote code, no `eval` of fetched content, no obfuscation. The extension is a single readable `sorter.js` |

## Troubleshooting

| Symptom | Fix |
|---|---|
| "Could not load playlist" | Log in at `open.spotify.com` in the same tab, reload the page, try **Reload** in the panel |
| "Spotify kept rate-limiting (429)" | Wait a minute and try again; large playlists make one request per 50 items plus one per artist group |
| "Moves sent, but verification differs at position N" | Spotify changed the playlist mid-sort (e.g. another device edited it). Reload in the panel and sort again. Undo is still available |
| Panel doesn't appear | Confirm the extension is enabled and reload the Spotify tab. The content script runs at `document_idle` |
| Page shows "Playback of protected content is not enabled" after refresh | A Spotify/browser DRM state issue, not the sorter. Reload the tab or restart the browser; the playlist data is already sorted |
| Token endpoint returns 401/403 | Spotify rotated the web player's TOTP secret/version. Re-extract `SECRET`, `TOTP_VER`, and the two GraphQL hashes from `web-player.bundle.js` and bump the constants at the top of `sorter.js` |

## Support / Donate

Playlist Vibe Sorter includes a built-in **Support / Donate via PayPal** section inside the extension panel (no third-party SDKs or tracking scripts — clicking **Donate with PayPal** opens PayPal directly in a new tab, and **QR** reveals a scannable PayPal QR code).

<p align="left">
  <a href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=chrismakesweb%40gmail.com&currency_code=USD&item_name=Playlist+Vibe+Sorter+Support&no_shipping=1">
    <img src="extension/icons/paypal-qr.jpg" alt="PayPal QR Code — CW Webster" width="200">
  </a>
</p>

To change the PayPal recipient or preset amounts before building/releasing:
1. Open [extension/sorter.js](extension/sorter.js) and edit `DONATE_CONFIG` near the top:
   - Set `paypalMe` to your PayPal.Me handle (e.g. `'johndoe'`), **or**
   - Set `paypalBusiness` to your PayPal email / merchant ID (currently `chrismakesweb@gmail.com`), **or**
   - Set `hostedButtonId` to a PayPal Donate hosted button ID.
2. Adjust `currency`, `amounts` (default `[3, 5, 10]`), `defaultAmount`, or `qrDataUri` if needed.
3. Rebuild the release zips with `node scripts/build.mjs`.

## Build & release

```powershell
node --check extension\sorter.js
node scripts\build.mjs
```

Produces:
- `dist/firefox/` — unpacked Firefox 128+ build
- `dist/playlist-vibe-sorter-chrome-1.3.0.zip` — Chrome / Edge upload
- `dist/playlist-vibe-sorter-firefox-1.3.0.zip` — AMO upload

Before a public store listing, remember the private-API caveat: `api-partner.spotify.com` Pathfinder is the web player's internal API, not the public Web API. It works while the hashes/secrets match the deployed web player, but it can break or be challenged on store review at any time, and the listing must not use Spotify branding as its own.
