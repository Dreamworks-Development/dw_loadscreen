<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-c1121f?style=flat-square" alt="Version 1.0.0">
  <img src="https://img.shields.io/badge/preis-kostenlos-3ddc84?style=flat-square" alt="Kostenlos">
  <img src="https://img.shields.io/badge/l%C3%A4uft%20mit-jedem%20Framework-151518?style=flat-square" alt="Läuft mit jedem Framework">
  <img src="https://img.shields.io/badge/sprache-EN%20%C2%B7%20DE-151518?style=flat-square" alt="Englisch und Deutsch">
</p>

# DW Loadscreen

Ein kostenloser Ladebildschirm für FiveM mit echtem Ladefortschritt, Farbthemen, Events, Tipps und Musikplayer.
Alles wird in einer `config.lua` eingestellt.

🇬🇧 English version: [README.md](README.md)

<p align="center"><img src="https://store.dreamworksrp.de/assets/img/products/loadscreen/01_hero.jpg" alt="DW Loadscreen" width="100%"></p>
<p align="center"><sub>Browser-Vorschau mit der Standard-Config, kein Screenshot aus dem Spiel.</sub></p>

## Funktionen

- **Echter Fortschritt**: eine Prozentzahl und vier benannte Phasen (Kern, Ressourcen, Karte, Sitzung) aus den Lade-Events von FiveM, dazu die Datei, die gerade lädt
- **Drei Hintergründe**: eine animierte Nachtszene von Los Santos (ohne eigene Dateien), eine Diashow oder ein Video in Dauerschleife
- **5 Farbthemen** oder eigene Farben: `crimson`, `ocean`, `emerald`, `violet`, `amber`, `custom`
- **Dein Branding**: Servername, Slogan und Logo. Ohne Logo erscheint ein Kürzel aus dem Servernamen
- **Spielerinfos**: Name des Spielers, Spielerzahl, Uhrzeit
- **Buttons** für Discord, Website, Shop oder anderes, mit jedem Font-Awesome-Icon
- **Events** mit Datum, Uhrzeit und Label. Vergangene Events verschwinden von selbst
- **Tipps**, die unten durchwechseln
- **Musikplayer** für eigene `.ogg`- und `.mp3`-Dateien: Pause mit der Leertaste, nächster Titel, Lautstärkeregler und Mausrad. Lautstärke, Stumm und Pause werden pro Spieler gespeichert
- **H** blendet die Oberfläche aus, damit man den Hintergrund sieht
- **Modus für schwache PCs**
- **Englisch und Deutsch**, keine Anfragen ins Internet (Schriften und Icons sind dabei)

<p align="center"><img src="https://store.dreamworksrp.de/assets/img/products/loadscreen/02_themes.jpg" alt="Farbthemen" width="100%"></p>
<p align="center"><sub>Die vier anderen Themen, Browser-Vorschau.</sub></p>

## Installation

1. Lade die neueste Version von der Seite [Releases](../../releases) herunter
2. Leg den Ordner in deine `resources/` und nenn ihn **`dw_loadscreen`**
3. Entferne oder stoppe andere Ladebildschirme. Es kann nur einer aktiv sein
4. Trag in deine `server.cfg` ein:
   ```
   ensure dw_loadscreen
   ```
5. Öffne `config.lua` und stell mindestens `Config.Server`, `Config.Links` und `Config.Locale = 'de'` ein

Die Ressource läuft eigenständig, mit Qbox, QBCore, ESX oder ganz ohne Framework.

## Einstellungen

| Option | Wirkung |
|---|---|
| `Config.Locale` | `'en'` oder `'de'` für alle eingebauten Texte |
| `Config.Server` | `Name`, `Slogan`, `Logo` (Pfad in `html/`, z. B. `'img/logo.png'`), `HeroLogo` (großes Logo über dem Titel) |
| `Config.Theme` | `'crimson'`, `'ocean'`, `'emerald'`, `'violet'`, `'amber'` oder `'custom'` mit `Config.CustomTheme` |
| `Config.Performance` | `'high'` oder `'low'` |
| `Config.Title` | Überschrift, Text zwischen `**` wird fett |
| `Config.Greeting` | `{name}` wird durch den Namen des Spielers ersetzt |
| `Config.Background` | `Mode` = `'scene'`, `'slideshow'` oder `'video'`, dazu `Dim` und die Einstellungen pro Modus |
| `Config.Links` | Buttons oben rechts: `Label`, `Icon` ([Font Awesome 6 Free](https://fontawesome.com/search?ic=free)), `Url` |
| `Config.Events` | `Date` (`JJJJ-MM-TT`), `Time`, `Title`, `Badge` (`'live'`, `'soon'`, `'info'`), optional `BadgeText` |
| `Config.Tips` | Liste der Tipps, `Config.TipInterval` in ms |
| `Config.Music` | `Volume`, `Shuffle`, `Tracks` |
| `Config.Credit` | Kleiner Hinweis „Made by Dreamworks Development“, `false` blendet ihn aus |
| `Config.ShutdownMode` | Wann der Ladebildschirm schließt, siehe unten |

### Eigene Dateien

| Was | Wohin | Config |
|---|---|---|
| Logo | `html/img/` (`.png`, `.svg`, `.jpg`, `.webp`) | `Config.Server.Logo = 'img/logo.png'` |
| Bilder für die Diashow | `html/img/bg/` (`.jpg`, `.png`, `.webp`, am besten 1920×1080) | `Config.Background.Slideshow.Images` |
| Video | `html/video/` (**nur `.webm`**, VP8 oder VP9, FiveM spielt kein `.mp4` ab) | `Config.Background.Video.File` |
| Musik | `html/audio/` (`.ogg` oder `.mp3`) | `Config.Music.Tracks` |

Jeder Spieler lädt diese Dateien herunter, bevor der Ladebildschirm erscheint. Halte sie also klein.
Nutze nur Musik, Bilder und Videos, die du verwenden darfst.

### Wann der Ladebildschirm schließt

| `Config.ShutdownMode` | Schließt … |
|---|---|
| `'session'` (Standard) | sobald die Netzwerksitzung steht. Die meisten Multicharacter-Scripts zeigen danach ihren eigenen Bildschirm |
| `'spawn'` | beim ersten `playerSpawned`-Event |
| `'manual'` | wenn dein Script `exports.dw_loadscreen:Close()` aufruft |

Verschwindet der Ladebildschirm mit deinem Multicharacter zu früh oder bleibt er zu lange stehen, probier einen anderen Modus.

## Bedienung

| Taste | Aktion |
|---|---|
| **Leertaste** | Musik pausieren / abspielen |
| **Mausrad** über dem Player | Lautstärke |
| **H** | Oberfläche aus- / einblenden |

## Support

- Fehler und Ideen: [Issues](../../issues)
- Discord: [discord.gg/xEGmNP7vmF](https://discord.gg/xEGmNP7vmF)

## Lizenz

[GNU GPLv3](LICENSE) – frei nutzbar, veränderbar und teilbar. Bitte lass den Copyright-Hinweis drin und verlinke dieses Repository.
Font Awesome, Space Grotesk und JetBrains Mono haben eigene Lizenzen, siehe [NOTICE.md](NOTICE.md).

<sub>Dreamworks Development // DW Loadscreen</sub>
