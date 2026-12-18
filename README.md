# Christmas Mystery Gifts

A mobile-first, anime-themed Christmas experience in pink, red, white, and gold. Play the **Endless Anime Jump** or **15s Star Dash** games to earn coins, complete holiday missions, unlock anime runners and costume auras, open Mystery Gift Boxes, and share personalized love gift links with zero logins or paid APIs.

## Features

- **Festive Anime Aesthetic**: Animated snowfall, glowing fairy lights, floating hearts & gifts, and optional Web Audio music box melody (muted by default).
- **Coin Arcade**:
  - **Endless Anime Jump**: Tap/Space to double-jump across snowy rooftops with power-ups (Star Magnet, 2x Coin Fever, Frost Shield, Sky Wings) and unlockable chibi anime runners.
  - **15s Star Dash**: Fast 15-second tap-the-star mini-game.
- **Missions & Local Wallet**: Progress (`coins`, `stars`, `gamesFinished`, unlocked characters/costumes, claimed missions) persists in `localStorage`.
- **Mystery Gift Shop & Wardrobe**: Open Rose (10), Santa (20), and Crystal (35) Mystery Boxes or unlock 6 anime characters and 4 costume trails.
- **Personalized Gift Creator & Recipient Unwrap**: 5 themes (`Christmas`, `Pink Love`, `Winter Crystal`, `Golden Mystery`, and `Anime Starlight`) encoded safely inside the URL fragment (`#gift=...`) so links work on any phone without a backend. Anyone with the link can read the message.

## Android-Friendly Testing

1. Run `npm install` and `npm run dev -- --host` on your computer.
2. Connect your Android phone to the same Wi-Fi network and open `http://<your-computer-local-ip>:3000` in Chrome on Android.
3. Or build the static bundle (`npm run build`) and test the production `dist/` folder via `npm run preview -- --host`.

## Free Hosting Steps

You can deploy the built static site (`npm run build` -> `dist/`) for free on:

- **Vercel**: Connect the repository, set build command `npm run build` and output directory `dist`.
- **Netlify**: Drag and drop the `dist/` folder or connect Git with `npm run build` / `dist`.
- **GitHub Pages**: Publish the `dist/` directory to `gh-pages` (all gift links work via `#gift=...` URL fragments).
