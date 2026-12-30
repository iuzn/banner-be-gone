# Banner Be Gone

A Safari extension for iPhone and iPad that hides the banners and sheets asking you to open a page in an app.

- `App/`: the container app (SwiftUI, iOS 26.2 and later). Shows whether the extension is on and opens its settings.
- `Extension/Resources/`: the extension. `blocker.css` hides banners of known libraries before the page is drawn;
  `blocker.js` finds the rest by what their buttons say and where they lie; `popup.*` switches it off for one site.
- `Art/`: `icon.py` draws the icons, `sim.sh` builds for the simulator, `sites.sh` opens real sites and keeps pictures.
- `docs/store/`: the App Store texts and the notes for App Review.

The project file is generated: run `xcodegen` in this folder. No network requests, no data collected.
What came from the 2025 version and what did not: `DECISIONS.md`. License: MIT.
