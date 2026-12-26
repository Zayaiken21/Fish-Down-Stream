# Fish Down Stream

A remastered, mobile- and desktop-friendly fluid-physics puzzle game inspired by *Downstream Panic!* — built for instant play, offline Home Screen bookmarking (PWA), and GitHub Pages deployment.

## Features

- **10 Handcrafted Initial Rounds** across three painted biomes:
  - *Tropical Lagoon* (Rounds 1–4)
  - *Geyser Canyon* (Rounds 5–7)
  - *Aurora Glacier* (Rounds 8–10, ending with a 100-fish cyclone finale)
- **Full Toolkit**: Bomb, Plant, Harpoon, Fan, Freeze, Vortex, and Safety Net
- **Classic Hazards & Props**: Sharks, sleeping Piranhas, swooping Seagulls, canyon Bugs, Storm Clouds, Rolling Boulders, Geysers, Wind/Water Switch Gates, and collectible Gold Coins
- **All 3 Modes**: Adventure, Free Play (unlimited tools + Rain Burst), and endless Survival Mode
- **Host-Ready Multiplayer Architecture**: All player actions route through one authoritative `executeCommand()` pipeline, with a Host Lobby preview ready for future WebRTC/WebSocket networking
- **Installable PWA**: Works offline with Add to Home Screen support for iOS, Android, and desktop

## Controls

- **Mobile / Touch**: Tap to drop Bombs, Harpoons, or Freeze; drag to draw Plants, stretch Nets, or aim Fans and Vortices.
- **Desktop**: Mouse click/drag plus keyboard shortcuts `1–7` (tools), `Space` (pause), `F` (2× speed), `R` (restart), and `M` (mute).

## Development

```bash
npm install
npm run dev
npm run build
```

## GitHub Pages Deployment

Push to `main` and enable **Settings → Pages → Source: GitHub Actions**. The included workflow builds and deploys `./dist` automatically using relative asset paths (`base: './'`).
