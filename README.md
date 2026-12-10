# Webby Browser

Webby is a lightweight browser project with two ways to use it:

- **Online version:** a browser-like interface that runs inside your existing web browser.
- **Desktop version:** an Electron app with its own browser window for visiting websites.

The online version includes tabs, an address bar, bookmarks, browsing history, and four built-in games: Snake, Pong, 2048, and Breakout.

## Use Webby online

Open the GitHub Pages site:

**[Launch Webby](https://kayneheffelfinger-cyber.github.io/webby-browser/browser/)**

You can also open the [landing page](https://kayneheffelfinger-cyber.github.io/webby-browser/) and select **Open Webby in your browser**.

In the online version:

- Enter a website address or search term in the address bar.
- Use the tabs to keep multiple pages open.
- Save pages with the bookmark star.
- Open the history menu to revisit recent pages.
- Select **Games** to play Snake, Pong, 2048, or Breakout.

### A limitation of the online version

Webby online displays websites inside an embedded frame. Many websites deliberately block being displayed inside frames, so they may show a blank page or refuse to load. This is a restriction set by those websites, not necessarily a problem with Webby. The online version offers an **Open in new window** option; for sites that need a separate browser window, try the desktop app.

## Run the desktop app

The desktop version is built with Electron. **Node.js is required** to install its dependencies and start it.

1. Install [Node.js](https://nodejs.org/) (which includes npm).
2. Download or clone this repository.
3. Open a terminal in the repository's `desktop` folder.
4. Install the dependencies and start Webby:

```bash
npm install
npm start
```

The desktop app includes tabs, navigation controls, bookmarks, mute, and fullscreen controls. Because it opens websites in its own browser view rather than embedding them in the online page, it can load many sites that refuse to load in the online version. Individual sites can still have their own compatibility restrictions.

## Project layout

- `index.html` — GitHub Pages landing page.
- `browser/index.html` — online, in-page browser and built-in games.
- `desktop/` — Electron desktop app (`main.js`, `index.html`, and `package.json`).
- `README.md` — project documentation.

## Notes

Webby is a small personal browser project, not a full replacement for a mainstream browser. Website compatibility, sign-in behavior, and media playback depend on each site's own policies and technical requirements.
