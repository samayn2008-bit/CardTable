# The Card Table

A small, offline-first scorekeeper for card games. It uses vanilla HTML, CSS, and JavaScript; IndexedDB stores player profiles, presets, active and completed games, and round scores. No server-side account or external service is used.

## Run locally

Service workers and install prompts require an HTTP origin. From this folder, start a simple server:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000` in a browser. For iPhone testing, the server must be reachable over your local network and served from HTTPS for installation; GitHub Pages provides HTTPS.

## Test the application

Use a current Safari, Chrome, or Firefox browser. Try a two-player game, then a game with ten or more players; enter negative, zero, and positive scores; edit and delete rounds; finish and rematch; rename and archive players; inspect the Archive and player profile; export a backup and restore it. In browser developer tools, inspect Application/Storage for the IndexedDB database `the-card-table` and the service worker cache. Test offline after the first successful load by disabling the network and reloading.

## Publish with GitHub Pages

1. Create a new GitHub repository in your account. Do not include private score data; the app has no data files that need publishing.
2. Put the contents of this folder at the repository root (or configure Pages to serve this folder from the selected branch).
3. Push the files to GitHub. In the repository, open **Settings → Pages**, choose **Deploy from a branch**, select the branch and folder, and save.
4. Wait for the Pages URL shown in that section. The app uses relative URLs and can be hosted at a repository subpath.

## Install on iPhone

Open the HTTPS Pages URL in Safari. Tap **Share → Add to Home Screen**, edit the name if desired, then tap **Add**. Launch the new home-screen icon for a standalone layout.

## Verify airplane-mode use

Open the deployed app online once and wait for it to finish loading and caching its app shell. Start a game and record a round. Turn on Airplane Mode, reopen the home-screen app, and confirm the game, players, and archive remain available. Scorekeeping and backup export/import run locally. Keep an exported backup outside Safari.

## Update the deployed app

Commit and push the new files to the Pages branch. For every application release, increment the version in `sw.js`'s `CACHE_NAME`. The app checks for releases at launch, when it returns to the foreground, and when connectivity returns. The new shell downloads in the background; **Update available → Update now** applies it only after the user accepts, and is deferred while a game or entry dialog is open. IndexedDB records and locally saved score drafts survive the reload. Older caches are removed after the new worker activates.

## Export and restore

Tap the arrow in the top bar and choose **Export full backup** to download a dated JSON file. To restore, choose the backup file from the same panel. The app validates the structure and asks before replacing all records on this device. Keep the export in Files, iCloud Drive, or another safe location.

## Local storage and limits

Records live in the browser's IndexedDB on the device. They are not synchronized between devices. Clearing Safari website data, uninstalling, or operating-system storage eviction can remove them. Export backups regularly, especially before moving to a new phone. The app intentionally ships without fictional players or game history; built-in game presets are configuration starters only.
