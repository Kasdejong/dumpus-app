> **This is a modified fork of [Androz2091/dumpus-app](https://github.com/Androz2091/dumpus-app).**
>
> This app no longer uses Dumpus's server: it processes your Discord data package on your device. The backend code in [`api/`](api) remains in the repo, but this app doesn't call it.
>
> Modified on 2026-12-07 by Kasdejong. Licensed under GPL-3.0 like the original; see [LICENSE](LICENSE).

<p align="center">
  <img src=".github/readme/hero.webp" alt="Five Dumpus share cards for a made-up account: 177,088 messages sent, top DMs, a 7-year recap, top servers and a 10 PM peak hour" width="100%">
</p>

<h1 align="center">Dumpus</h1>

<p align="center">
  <b>Stats for Discord.</b> Dumpus reads the data package Discord gives you, shows who you talk to, where you hang out and when you're online, and turns it into cards to share.
</p>

<p align="center">
  <a href="https://apps.apple.com/us/app/dumpus-stats-for-discord/id6450952260"><img src="assets/appstore.svg" alt="Download on the App Store" height="54"></a>
  <a href="https://play.google.com/store/apps/details?id=app.dumpus.app"><img src="assets/playstore.svg" alt="Get it on Google Play" height="54"></a>
  <a href="https://web.dumpus.app"><img src=".github/readme/web-app.svg" alt="Open the web app" height="54"></a>
</p>

<p align="center">
  The original Dumpus project (Androz2091): <a href="https://github.com/Androz2091/dumpus-app/releases/latest">desktop builds for Windows and macOS</a> · <a href="https://androz2091.fr/discord">its Discord server</a><br>
  Questions about this fork: <a href="https://github.com/Kasdejong/dumpus-app/issues">GitHub issues</a>
</p>

## What you get

<table>
  <tr>
    <td align="center" width="25%"><img src=".github/readme/overview.webp" alt="The overview of a made-up account: messages sent, most active DMs and servers"></td>
    <td align="center" width="25%"><img src=".github/readme/top.webp" alt="The top DMs of a made-up account"></td>
    <td align="center" width="25%"><img src=".github/readme/stats.webp" alt="Charts of messages sent and minutes on Discord over seven years"></td>
    <td align="center" width="25%"><img src=".github/readme/details.webp" alt="A friend's page: messages, top chat hour, sentiment and activity over time"></td>
  </tr>
  <tr>
    <td align="center">Your numbers at a glance</td>
    <td align="center">Top DMs, servers and channels</td>
    <td align="center">Your activity over time</td>
    <td align="center">A page for each of them</td>
  </tr>
</table>

- Look at the last 4 weeks, 6 months, year, or your whole history.
- Share 8 story cards and a square summary, drawn on your device.
- Keep several packages and switch between them.

The screenshots and cards show a made-up account.

## Run it yourself

This fork has no release builds, and the App Store, Google Play and web app buttons above are upstream's, which use upstream's server. To run this version on your computer, you need git, Node.js 22.22.2+, 24.15+ or 26+, and Go 1.26. Without Go, the build finishes but the app can't read a package.

```bash
git clone -b offline-only https://github.com/Kasdejong/dumpus-app.git
cd dumpus-app
npm install -g corepack@latest
corepack enable
pnpm install
pnpm build
pnpm start
```

`npm install -g corepack@latest` and `corepack enable` install Corepack and give you the pnpm version the project pins. Open the address `pnpm start` prints and choose the `package.zip` from Discord's email.

[DEVELOPERS.md](DEVELOPERS.md) covers `pnpm dev`, the desktop app (Tauri) and the phone apps.

## Your data

- You open the `package.zip` from Discord's email. The app turns it into a database with [`dumpus-processor`](processor), on your device, and keeps it there. The package isn't uploaded.
- The app still loads Discord avatars from `cdn.discordapp.com`, with URLs built from the user IDs in your package, and a build may include an optional analytics script.
- **Delete current package** in the settings deletes it from your device.
- It's all open source.

## In this repo

| Folder                                                                         | What it is                                                                   |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| [`src/`](src), [`android/`](android), [`ios/`](ios), [`src-tauri/`](src-tauri) | The app, in Next.js, with Capacitor for Android and iOS and Tauri on desktop |
| [`api/`](api)                                                                  | Upstream's API that queues packages, in Python; this app doesn't use it      |
| [`processor/`](processor)                                                      | `dumpus-processor`, which turns a package into the app's database, in Go     |
| [`landing/`](landing)                                                          | [dumpus.app](https://dumpus.app), the website                                |

[`landing/`](landing) is upstream's marketing site, and the App Store, Google Play and web app links above lead to upstream's hosted builds.

## Contributing

- [CONTRIBUTING.md](CONTRIBUTING.md): how to send a change
- [DEVELOPERS.md](DEVELOPERS.md): run and build the app
- [TRANSLATING.md](TRANSLATING.md): translate it on Crowdin

Dumpus is licensed under [GPL-3.0](LICENSE).
