<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-c1121f?style=flat-square" alt="Version 1.0.0">
  <img src="https://img.shields.io/badge/price-free-3ddc84?style=flat-square" alt="Free">
  <img src="https://img.shields.io/badge/works%20with-any%20framework-151518?style=flat-square" alt="Works with any framework">
  <img src="https://img.shields.io/badge/lang-EN%20%C2%B7%20DE-151518?style=flat-square" alt="English and German">
</p>

# DW Loadscreen

A free loading screen for FiveM with real loading progress, color themes, events, tips and a music player.
Everything is set up in one `config.lua`.

🇩🇪 Deutsche Version: [README.de.md](README.de.md)

<p align="center"><img src="https://store.dreamworksrp.de/assets/img/products/loadscreen/01_hero.jpg" alt="DW Loadscreen" width="100%"></p>
<p align="center"><sub>Browser preview with the default config, not an in-game screenshot.</sub></p>

## Features

- **Real progress**: one percentage and four named phases (core, resources, map, session), fed by the FiveM loading events, plus the file that is loading right now
- **Three backgrounds**: an animated Los Santos night scene (no files needed), an image slideshow or a looping video
- **5 color themes** or your own colors: `crimson`, `ocean`, `emerald`, `violet`, `amber`, `custom`
- **Your branding**: server name, slogan and logo. Without a logo a monogram of your server name is shown
- **Player info**: name of the connecting player, player count, clock
- **Buttons** for Discord, website, shop or anything else, with any Font Awesome icon
- **Events** with date, time and badge. Past events hide themselves
- **Tips** that rotate at the bottom
- **Music player** for your own `.ogg` / `.mp3` files: Space to pause, next track, volume slider and mouse wheel. Volume, mute and pause are saved per player
- **H** hides the interface so players can look at the background
- **Low performance mode** for weak PCs
- **English and German**, no external requests (fonts and icons are bundled)

<p align="center"><img src="https://store.dreamworksrp.de/assets/img/products/loadscreen/02_themes.jpg" alt="Color themes" width="100%"></p>
<p align="center"><sub>The four other themes, browser preview.</sub></p>

## Installation

1. Download the latest release from the [Releases](../../releases) page
2. Put the folder into your `resources/` and name it **`dw_loadscreen`**
3. Remove or stop any other loading screen resource. Only one can be active
4. Add to your `server.cfg`:
   ```
   ensure dw_loadscreen
   ```
5. Open `config.lua` and set at least `Config.Server`, `Config.Links` and `Config.Locale`

The resource is standalone. It works with Qbox, QBCore, ESX or no framework at all.

## Configuration

| Option | What it does |
|---|---|
| `Config.Locale` | `'en'` or `'de'` for all built-in texts |
| `Config.Server` | `Name`, `Slogan`, `Logo` (path inside `html/`, e.g. `'img/logo.png'`), `HeroLogo` (big logo above the title) |
| `Config.Theme` | `'crimson'`, `'ocean'`, `'emerald'`, `'violet'`, `'amber'` or `'custom'` with `Config.CustomTheme` |
| `Config.Performance` | `'high'` or `'low'` |
| `Config.Title` | Headline, text between `**` is bold |
| `Config.Greeting` | `{name}` is replaced with the player's name |
| `Config.Background` | `Mode` = `'scene'`, `'slideshow'` or `'video'`, plus `Dim` and the settings per mode |
| `Config.Links` | Buttons in the top right: `Label`, `Icon` ([Font Awesome 6 Free](https://fontawesome.com/search?ic=free)), `Url` |
| `Config.Events` | `Date` (`YYYY-MM-DD`), `Time`, `Title`, `Badge` (`'live'`, `'soon'`, `'info'`), optional `BadgeText` |
| `Config.Tips` | List of tips, `Config.TipInterval` in ms |
| `Config.Music` | `Volume`, `Shuffle`, `Tracks` |
| `Config.Credit` | Small "Made by Dreamworks Development" note, `false` hides it |
| `Config.ShutdownMode` | When the loading screen closes, see below |

### Your own files

| What | Where | Config |
|---|---|---|
| Logo | `html/img/` (`.png`, `.svg`, `.jpg`, `.webp`) | `Config.Server.Logo = 'img/logo.png'` |
| Slideshow images | `html/img/bg/` (`.jpg`, `.png`, `.webp`, ideally 1920×1080) | `Config.Background.Slideshow.Images` |
| Video | `html/video/` (**`.webm` only**, VP8 or VP9, FiveM cannot play `.mp4`) | `Config.Background.Video.File` |
| Music | `html/audio/` (`.ogg` or `.mp3`) | `Config.Music.Tracks` |

Every player downloads these files before the loading screen appears, so keep them small.
Only use music, images and videos you are allowed to use.

### Closing the loading screen

| `Config.ShutdownMode` | Closes … |
|---|---|
| `'session'` (default) | as soon as the network session is running. Most multicharacter scripts show their own screen after that |
| `'spawn'` | on the first `playerSpawned` event |
| `'manual'` | when your script calls `exports.dw_loadscreen:Close()` |

If the loading screen disappears too early or stays too long with your multicharacter, try another mode.

## Controls

| Key | Action |
|---|---|
| **Space** | Pause / play music |
| **Mouse wheel** over the player | Volume |
| **H** | Hide / show the interface |

## Support

- Bugs and ideas: [Issues](../../issues)
- Discord: [discord.gg/xEGmNP7vmF](https://discord.gg/xEGmNP7vmF)

## License

[GNU GPLv3](LICENSE) – free to use, modify and share. Please keep the copyright notice and link back to this repository.
Font Awesome, Space Grotesk and JetBrains Mono are under their own licenses, see [NOTICE.md](NOTICE.md).

<sub>Dreamworks Development // DW Loadscreen</sub>
