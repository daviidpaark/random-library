# Random Library

A Spicetify custom app that displays your saved Spotify albums and followed artists in a shuffled, filterable grid with on-demand artist discographies, edition deduplication, and random discovery. Find it in the left sidebar under the shuffle icon.

Companion to [Release List](https://github.com/daviidpaark/release-list); both apps share the same card and artwork design.

## Features

- **Albums, Artists, Discover, and Outdated Modes**
  - **`Albums`**: Your saved albums, loaded from the local library.
  - **`Artists`**: A shuffled grid of the artists you follow.
  - **`Discover`**: A shuffled grid of releases from followed artists that are not in your library. Toggle **Albums**, **EPs**, and **Singles**. The shuffle gives every artist equal weight, editions of one title are grouped behind their **editions** chip, and titles you already saved in any edition are left out unless you turn on **In Library** to see the full catalog (saved releases show a ✓). Requires [Release List](https://github.com/daviidpaark/release-list), and covers the releases inside its sync window.
  - **`Outdated`**: Saved albums Spotify pulled. Usually Spotify re-released them under a new id and relinked the old tracks, so they still play under a stale id; some no longer play at all. Each card shows the current release's cover in the corner (click it to open the release), and **Replace** saves the current release and removes the old one, while **Remove** only removes the old one. The current release is found from Spotify's own track relinks, never by name. A release that is much longer than the old album is only accepted when the covers match, and cards whose cover changed say **new cover**. Filter by **Albums**, **EPs**, **Singles**, **Outdated**, **Unplayable**, and **Track count changed**. The tab appears only when something is flagged.
- **Random Picks**
  - **`Random Album`** opens a random album from the ones shown, so a search narrows it. In **Discover** it picks a random artist first, then one of their releases from the current selection.
  - **`Random Artist`** opens the full discography of a random followed artist, or of one matching your search.
  - Step back and forward through past random artists with the arrows around a step counter (e.g. `3 of 5`).
  - Selected release filters persist across **Random Artist** rolls, so you can keep discovering within one category.
- **Artist Discography**
  - Click any followed artist to open their discography inside the app.
  - Filter by `All`, `Albums`, `EPs`, `Singles`, `In Library`, or `Editions`.
  - The artist's name opens their Spotify page.
- **Edition Deduplication**
  - Groups standard, deluxe, expanded, anniversary, and remastered versions of the same album.
  - Shows your saved version when present; otherwise the most complete edition.
  - The **editions** chip next to the artist name lists every version with its tracks, year, a ✓ when it's in your library and a play button.
- **Cards and Artwork**
  - Hover to reveal a green play button that starts playback immediately.
  - In Discover and discographies, a `+` on hover saves an album, and a `✓` marks the ones in your library. Clicking the ✓ asks before removing it. Albums mode has no ✓, since everything there is saved.
  - A colored dot and the release type, date and track count below each cover. Spotify groups EPs with singles, so a single with 4 or more tracks is shown as an EP.
  - Cards, names and buttons work with the keyboard, colors follow your Spicetify theme, and the grid scales from ultra-wide displays down to compact split-screen windows.
- **Search and Sort**
  - Debounced search by album title or artist name.
  - Sort by *Shuffled*, *Album A–Z / Z–A*, *Artist A–Z / Z–A*, or release date (*Newest* / *Oldest first*).
  - **`Shuffle`** reshuffles, and returns to the shuffled order from any other sort.
- **Refresh**: Click the refresh icon to sync newly saved albums and followed artists from Spotify (also clears random navigation history).
- **Export**: Export your saved albums as JSON or CSV from the **Export Saved Albums** entry in the profile menu.
- **Web Sync** (optional): Enter the address of a [Streaming Library](https://github.com/daviidpaark/streaming-library) container in **Settings** to browse your library from a phone. **Sync now** and **Refresh** push your saved albums and followed artists to it, and a small background script pushes again whenever you save or remove an album or follow or unfollow an artist while Spotify is open, even with Random Library closed. On another computer with the same address (or the public read-only one), saved-album release dates load from the server instead of being looked up one album at a time. With the read-only address, Random Library never pushes and hides **Sync Now**.

## How It Works

- Saved album release dates and track counts load once in the background and are cached locally.
- If [Release List](https://github.com/daviidpaark/release-list) is installed, Random Library reuses its cached release data (read-only) before requesting anything from Spotify. The **Discover** mode is built entirely from that cache and sends no requests of its own.
- The **Outdated** check looks up only saved albums missing from Release List's catalog or by artists you don't follow, one at a time, about once a second, and re-checks each about weekly. It runs while the app is open, stops when you leave, and pauses for half an hour after a rate limit. Covers are compared from Spotify's image thumbnails, with no API requests.

## Requirements

- [Spicetify](https://spicetify.app) installed and configured (`spicetify backup` run at least once)
- Spotify desktop app

## Install

### Windows (PowerShell)

```powershell
iwr -useb "https://raw.githubusercontent.com/daviidpaark/random-library/main/install.ps1" | iex
```

### macOS / Linux

```bash
curl -fsSL "https://raw.githubusercontent.com/daviidpaark/random-library/main/install.sh" | bash
```

The script will:

1. Verify `spicetify` is in your PATH and locate your `config-xpui.ini`
2. Download `index.js` and `manifest.json` into your Spicetify `CustomApps/random-library/` folder
3. Remove the legacy `random-albums` app and register `random-library` in `config-xpui.ini`
4. Run `spicetify apply`

Restart Spotify if it was already open.

## Uninstall

### Windows (PowerShell)

```powershell
iwr -useb "https://raw.githubusercontent.com/daviidpaark/random-library/main/uninstall.ps1" | iex
```

### macOS / Linux

```bash
curl -fsSL "https://raw.githubusercontent.com/daviidpaark/random-library/main/uninstall.sh" | bash
```

## Icons

Icons come from [Material Icons](https://github.com/google/material-design-icons) (Apache 2.0), [Feather](https://github.com/feathericons/feather) (MIT), and the glyph set Spotify's desktop client exposes through Spicetify (`Spicetify.SVGIcons`).

## Disclaimer

This project is an independent, open-source custom app and is not affiliated with, sponsored by, or endorsed by Spotify. Spotify is a registered trademark of Spotify AB.

## AI Disclosure

> [!NOTE]
> This is a personal homelab project developed with the assistance of **GitHub Copilot (Claude Sonnet / Opus)**, **Google Antigravity (Gemini Flash / Pro)**, and **Claude Code (Claude Opus)**. It is shared publicly for other Spotify and Spicetify users. Feedback and issue reports are welcome.

## License

[MIT License](LICENSE) © 2026 David Park
