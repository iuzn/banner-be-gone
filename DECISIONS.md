# Decisions

## D1. What 1.0 carries from the 2025 version, and what it drops (2026-12-28)
Carried: the name, the bundle ids, removing the `apple-itunes-app` tag, watching the page for late banners, the red banner
as the mark's subject, the MIT licence.
Dropped, with the reason:
- `al:*` and `twitter:app:*` tag removal: these tags describe links for other apps and draw nothing on the page.
- The macOS app: the App Store record is for iOS only.
- The icon: it showed a compass close to Safari's own icon, a trademark risk in review.
- `activeTab` and `scripting` permissions: nothing used them.
- The template web view as the app's screen: it could not say whether the extension was on.
The old files are in git history before this change.

## D2. iOS 26.2 is the minimum (2026-12-28)
It is the first iOS where an app can read its extension's state and open its page in Settings (SFSafariExtensionManager,
SFSafariSettings).

## D3. What is hidden (2026-12-28)
A box is hidden when it floats over the page or lies at its very top, holds a control that pushes an app, and holds
nothing a person needs: a form, consent, an article, the site's own menu. A lone "Open app" button goes by itself and its
bar stays. Links to an app inside the text stay.

## D4. iPad, from 1.1 on (2026-12-30)
The app follows the window: below 700 points it is the iPhone's screen, above it one column of a sensible width, and in a
window held sideways the page and the button at the left with the cards at the right. On an iPad Safari keeps extensions
under a button of their own at the right of the address (Apple's iPad User Guide, iPadOS 27), so that line is written anew.
Settings, Apps, Safari, Extensions is the same path on both.

## D5. Instagram's strip from iOS goes with #weblink (2026-12-31)
The "Open in the Instagram app" strip is drawn by iOS from Instagram's app link file, not by the page. That file leaves out
addresses that end in #weblink, so the extension adds it on instagram.com only. The owner saw it work on his iPhone with
1.1 (2). Other sites' strips for installed apps can stay, and the app and the store text say no more than that.

## D6. 1.1 ships for iPhone only (2026-12-31)
Replaces the iPad part of D4 for this version: the owner put iPhone and Android first, and the iPad store pictures are not
made. The iPad layout stays in the code; `TARGETED_DEVICE_FAMILY: "1,2"` and the texts in git bring it back.
