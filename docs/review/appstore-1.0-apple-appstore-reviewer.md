# App Review read: Banner Be Gone 1.0

App id 6748111697, version 1.0 (id 272ffe41-2567-404c-937e-ec42b43e407a), iOS, never released. Read 2026-12-28 at commit ab949aa, branch release/1.0. No code changed.

How it was checked: source, store texts, all 8 store pictures, App Store Connect (read-only) and the three web pages were read. Nothing was run. Findings about `blocker.js` are **traced by reading the code**, not seen on a page. Line numbers are at ab949aa.

## 1. Executive summary
- Purpose: a Safari web extension for iPhone that hides "open in app" banners, sheets and buttons, with an app that shows its state and opens its settings.
- Verdict: no new P0. Two P1 in `blocker.js`: it can hide sign-in or payment controls, and a whole site header. Both contradict the description, and both need a new build.
- Top risks: P1-1 sign-in and payment buttons; P1-2 the site's header; P2-1 undisclosed removal of Safari's own Smart App Banner tag (4.4.2, 2.3.1).
- Fast wins: three text edits (P2-1 notes, P2-6 "nothing is kept", P2-7 "Safari extension"); one regex (P2-5); a Turkish popup picture (P2-8).
- 4.2 looks sufficient: working extension, live state, settings link, setup steps, test page, per-site switch. 5.1: no network, analytics or account code found; the policy matches the code.

## 2. Risk register

| P | Area | Finding | Why review might reject | Evidence | Recommendation | Effort | Confidence |
|---|---|---|---|---|---|---|---|
| P1-1 | Content | Sign-in and payment controls naming another app are treated as "open in app" | 2.3.1 / 2.1: text says sign-in stays; a page loses a needed step | `blocker.js:16-17, 51, 65-77, 138-139` | Exempt them; protect sign-in and payment sheets | S | High on the match, Med that a reviewer meets it |
| P1-2 | Content | A site's whole header can be hidden when its other controls are unlabelled icons | Text and picture 3 say the bar and menu stay | `blocker.js:37, 70-76, 87-90` | Count unlabelled controls; never hide header/nav | S | High on the logic, Med that a reviewer meets it |
| P2-1 | Safari | Removes the tag behind Safari's own banner; notes do not say so | 4.4.2 (no interference with Safari UI), 2.3.1 | `blocker.js:9-10, 118-120`; `review-notes.txt:1` | Disclose in the notes | S | Low that it is rejected |
| P2-2 | Content | A site menu with up to 4 other links and an app link is hidden | Text: "the site's menu" stays | `blocker.js:52, 74-76` | Exempt nav and menus | S | Med |
| P2-3 | Technical | Hiding is permanent on boxes that sites reuse | A later sign-in or menu in the same box never shows | `blocker.js:40-44, 98-109` | Re-check and restore | M | Med |
| P2-4 | Metadata | Banners whose button says only "Open", "Get", "Install" or "Aç" are missed unless the link is a known store/linker address or the box has a known library class. Turkish "Uygulamayı İndir" and "UYGULAMAYI AÇ" are missed too | Bullet 1 promises banners without a limit | `blocker.js:11-28, 47-53`; `blocker.css:3-7`; `description.*.txt:3` | Match those words inside a banner that mentions an app | M | High on the logic |
| P2-5 | Content | The Turkish cookie exemption never matches | Turkish text promises "çerez bildirimleri" stay | `blocker.js:69`; `description.tr.txt:7` | Take `çerez` out of `\b...\b` | S | High on the logic, Low impact |
| P2-6 | Metadata / Privacy | "Nothing about the pages you visit is kept" is not exact | 2.3.1 / 5.1.1: names of switched-off sites are stored | `description.en.txt:11`, `description.tr.txt:11`; `popup.js:23` | Say what is kept | S | High |
| P2-7 | Metadata | Neither description says it is a Safari extension | 4.4: marketing text must disclose the extension clearly | `description.en.txt:1, 9`, `description.tr.txt:1, 9`; ASC subtitle and promo text | Add the words | S | Med |
| P2-8 | Metadata | Turkish picture 4 shows the popup in English | 2.3.3: the picture is not what a Turkish user sees | `build/store/tr/4.png`; `Art/store.py:39, 46`; `_locales/tr/messages.json:4` | Retake with a Turkish popup | S | High on the fact, Low that it is rejected |
| P3-1 | UX | "It is on." appears when site access may still be missing | Reviewer may skip step 3 and see banners | `HomeView.swift:20-21, 63-65` | Softer line, or keep: the card below explains | S | Med |
| P3-2 | Content | A block or button link inside an article is hidden; only inline links stay | Text: "links inside an article" stay | `blocker.js:138` | Skip controls inside `article` paragraphs | S | Med |
| P3-3 | UX | Popup count omits several boxes the CSS hides | "Nothing to hide" can be wrong | `blocker.css:5-6` against `blocker.js:175` | Share one list | S | High |
| P3-4 | Metadata | Keywords "popup", "blocker", "açılır", "pencere", "engelleyici" suggest a general popup blocker | 2.3.7 accuracy | ASC keywords, both locales | Optional swap | S | Low |
| P3-5 | Technical | iPhone-only app may be reviewed on an iPad | Settings route there not seen | `project.yml:40` | Unverified; notes could say "iPhone" (they do) | S | Low |

## 3. Detailed findings

### Content: what the blocker hides
**P1-1 Sign-in and payment.** The first OPEN pattern accepts any words before a final "app". It matches "Continue with Cash App", "Use Cash App", "Use authenticator app" and "Open your banking app". With no banner around it, the control itself is hidden unless it is `display: inline` (line 138), and a normal button is not. Inside a dialog with four or fewer other labelled controls, the whole dialog goes and the page is unlocked. `needed()` also has two sign-in gaps: a phone or code field outside a `<form>` (only password, email and search are listed without `form`), and a sheet made only of buttons ("Continue with Google", "Sign up", "Open in app"). It has no check for payment.
Change: refuse a match when the text names another app or a verification app (cash, authenticator, bank, wallet and the like); treat any visible text, tel or number input as needed; treat a box with sign-in or payment words as needed.
Verify: a page with those four buttons, a phone-field sheet and a buttons-only sign-in sheet; all must stay.

**P1-2 The site's header.** `label()` reads text, `aria-label` and `value`, not an image's `alt`. `needed()` skips controls with no label. A sticky or top header with an image logo link, an unlabelled menu icon and "Get app" or "Open app" therefore counts zero other controls, and the whole header is hidden, menu included. `header` and `nav` are not exempt.
Change: count an unlabelled control as "other" unless it is the only one (a close cross); read `alt` and `title`; for `header`/`nav`, hide only the button.
Verify: that header; the logo and menu must stay.

**P2-2 Menus.** An open drawer taller than a quarter of the screen with an App Store link and at most four other links passes `needed()` and is hidden.

**P2-3 Reused boxes.** `hide()` sets `display: none !important` and nothing removes it while the page lives. Single-page sites often reuse one modal box, so a later sign-in in that box stays invisible. `unlock()` also hides every empty full-screen fixed layer, which can be a menu or toast container that is filled later, and leaves `overflow: auto` forced on the page.
Change: when a hidden box's content changes, re-check it and restore it if it no longer pushes an app.

**P2-4 Missed banners.** "Open" alone is recognised only through its link or a known library class. The store pictures' demo page works because its link is `https://apps.apple.com/app/id0`. A script button or a link on the site's own domain is missed. Content scripts also run only in the top frame, so banners inside other iframes are missed except Branch's.

Turkish capitals: JavaScript's `/i` does not pair "İ" with "i" or "I" with "ı", so the ordinary label "Uygulamayı İndir" and an all-capitals "UYGULAMAYI AÇ" do not match lines 18 and 25. Change: lower-case the text with `toLocaleLowerCase("tr")` for the Turkish patterns.

**P2-5 Turkish cookies.** In JavaScript `\b` is ASCII-only, so there is no boundary between a space and "ç". Impact is small: it matters only when a cookie notice also holds an app link. English "cookie" and "consent" do match.

### Safari rules
**P2-1 Smart App Banner.** Guideline 4.4.2 says Safari extensions may not interfere with System or Safari UI elements. The code's own comment says Safari draws this banner. The code only edits the page's tag, which is a fair defence, but the notes describe only banners "that websites draw". Whether the removal works is unverified, as already known. Two places still lean on it: the popup counts every removed tag as "hidden" (`blocker.js:119, 168`), so it can say "1 hidden on this page" while Safari's banner shows; and bullet 1 of the description and the app's line "Pages open in Safari without banners that push an app" (`HomeView.swift:21`) make no exception for it.
Change: disclose it in the notes, and do not count the tag until removal is seen on a phone.
All-sites access is justified in the notes and matches the function (4.4.2, "strictly necessary"). `storage` is the only permission.

### Privacy & Data Handling
No network, analytics or third-party SDK code in `App/` or `Extension/`. No required-reason API seen, so no privacy manifest need found. The policy page (HTTP 200) correctly says switched-off site names stay on the phone. **P2-6**: the description does not. Suggested text:
- EN: "Nothing about the pages you visit is kept, except the names of sites where you switch it off, and those stay on your iPhone."
- TR: "Açtığınız sayfalarla ilgili hiçbir şey saklanmaz; yalnızca kapattığınız sitelerin adları iPhone’unuzda tutulur."

### Metadata
**P2-7** suggested first use: EN "Banner Be Gone is a Safari extension that hides them." TR "Banner Be Gone, bunları gizleyen bir Safari uzantısıdır."
**P2-8**: the Turkish popup strings exist; only the picture is English. The web pages it shows are English only, which is acceptable.
No price or "free" word in either locale's name, subtitle, promo text, description, keywords or pictures. No other mobile platform is named (2.3.10). The uploaded pictures are the files in `build/store` (MD5 equal).

### Permissions, Monetization, Account
No system permission prompt, no purchase, no account. n/a.

### App Store Connect state
The last `asc validate` run gave one error: the attached build f8ddd69b is expired (the 2025 0.1.0 upload). The new build is being uploaded by the coordinator and must be attached. The 2025 builds are on version 0.1.0, so 1.0 (1) does not collide. An earlier error, age rating `socialMediaAgeRestricted` missing, was gone on the second run.

### Our own rejection rules (`docs/APP-REVIEW-RULES.md`)
| # | Rule | Result |
|---|---|---|
| 1 | 5.1.1(iv) no "Allow ... Access" button before a system prompt | pass (no system prompt; buttons say "Open Safari settings"; script 0 hits) |
| 2 | 2.3.7 no price word in picture captions | pass (all 8 pictures read; script 0 hits) |
| 3 | 2.1(b) purchase sheet not inside a Form row | n/a (no purchase) |

`scripts/app-review-check.py`: OK, 0 hits.

## 4. Reviewer experience
| Step | Result |
|---|---|
| Install and launch | unverified (not run) |
| First-run clarity | succeeds by code and pictures: state, three steps, one button |
| Permissions | unverified: Settings route not seen; the notes and the alert give the manual path |
| Core feature on /try | should succeed: fixed bar with "Open in app" matches; picture 4 shows "1 hidden on this page" |
| Per-site switch | should succeed by code (`popup.js:20-30`); not run |
| Purchase and restore | n/a |
| Privacy, support, try pages | succeed, HTTP 200 |
| Offline | app screen needs no network; the three links do |
| Reviewer's own choice of sites | at risk: P1-1, P1-2, P2-4 |

## 5. Suggested reviewer notes
Keep the current notes. Add after the first paragraph:

> Some sites also carry a page tag (apple-itunes-app) that asks Safari to show an app banner. The extension removes that tag from the page it is looking at. It does not change Safari itself or its controls.

The last line, "It does not touch cookie notices, sign-in forms or advertising", is true only after P1-1 and P2-5 are fixed.

## 6. Hand-off
Builder: fix P1-1 and P1-2, which need a new build, then ask for a re-check. The text edits need no build.

## Builder's answer, build 1.0 (2), 2026-12-28
- P1-1, P1-2, P2-2, P2-3, P2-4, P2-5: fixed in `blocker.js`. 24 small pages (sign-in sheet, code field, payment, icon-only header, menu, reused box, Turkish capitals and others) behave as expected in a browser; YouTube, Goodreads, Twitch, Tumblr and Yelp looked at in the simulator's Safari.
- P2-1: disclosed in the notes; the tag is no longer counted. P2-6, P2-7: both descriptions changed. P2-8: picture retaken in Turkish.
- Seen in the simulator: the per-site switch, off and on state, the test page. Not seen: Settings opening on the extension's page (the simulator stops at the first page), and Safari's own banner.
- P3-1 to P3-5: left as they are.
