<p align="center">
  <img src="Abysm/Assets.xcassets/AppIcon.appiconset/AppIcon.png" alt="ABYSM" width="160" height="160" />
</p>

<h1 align="center">ABYSM</h1>

<p align="center">
  <a href="https://apps.apple.com/app/abysm-dive-the-deep-sea/id6783505799"><strong>Download on the App Store</strong></a> ·
  <a href="https://abysm.apoorvdarshan.com/">Explore the website</a> ·
  <a href="#build-and-run">Run in Xcode</a>
</p>

Swim from a sunlit reef to **Challenger Deep**, 10,935 metres below the surface. ABYSM is a quiet pixel-art game for iPhone and iPad (iOS 17+). There’s no timer, combat or checklist. Linger beside a manatee, follow the glow of a lanternfish or race back up and breach the surface.

**The first 1,000 m are free.** Explore the Sunlight and Twilight zones and meet 35 creatures. A one-time purchase, **Unlock the Deep**, opens the remaining three zones and 40 more creatures. No ads or subscriptions.

<p align="center">
  <img src="store/metadata/screenshots/ios/iphone/01-iphone-sunlight-zone-marketing.png" alt="ABYSM App Store screenshot of the Sunlight Zone" width="48%" />
  <img src="store/metadata/screenshots/ios/iphone/03-iphone-midnight-zone-titanic-marketing.png" alt="ABYSM App Store screenshot of the Titanic in the Midnight Zone" width="48%" />
</p>

## Your first dive

Choose **New Game** and drag the bottom-left joystick down. Once you pass 200 m, try switching the headlamp off for a moment. With headphones on, listen for the change in the ambient sound as you descend. Choose **Continue** on the title screen to return to a saved dive.

The four buttons at the bottom right mirror the face buttons on a controller. Hold either speed button while steering, then release it to slow down.

| Action | Touch | Controller |
|---|---|---|
| Swim | Joystick | Left stick or D-pad |
| Rise to the surface | Top of diamond | Y |
| Toggle headlamp below 200 m | Bottom of diamond | A |
| Boost | Left (`>>`) | X or right shoulder |
| Turbo | Right (`>>>`) | B or right trigger |
| Pause | Top left | Menu |
| Mute | Top right | L1 |

## Field guide

The dive follows five ocean zones. Each of the **75 creatures** has a short fact, and there are **eight landmarks** to find. Here’s one stop in each zone:

| Zone | Depth | Look for |
|---|---:|---|
| Sunlight | 0–200 m | Manatee at 3 m |
| Twilight | 200–1,000 m | Lanternfish at 500 m |
| Midnight | 1,000–4,000 m | RMS Titanic at 3,800 m |
| Abyss | 4,000–6,000 m | Fangtooth at 4,700 m |
| Hadal | 6,000–10,935 m | Hadal snailfish at 8,336 m |

[Browse the creature catalog](Abysm/Creatures.swift) or look for the USS Johnston at 6,241 m on the way to the trench floor.

## 🌍 Languages

English · Spanish · French · German · Italian · Brazilian Portuguese · Russian · Polish · Dutch · Turkish · Hindi · Japanese · Korean · Simplified Chinese · Traditional Chinese · Arabic

All text lives in a single `Localizable.xcstrings` String Catalog. Latin-script languages keep the retro pixel font; other scripts (CJK, Cyrillic, Devanagari, Arabic) fall back to a glyph-complete system font so everything renders and shapes correctly.

## 🛠️ Built with

- **Swift 5** + **SpriteKit** — the whole game is a handful of `SKScene`s and nodes.
- **GameController** — MFi / Xbox / PlayStation controller support.
- **AVFoundation** — looping, depth-mixed generated ambience.
- **Core Haptics** — controller + device rumble for key moments.
- **String Catalogs** — 16-language localization.
- Procedural pixel textures and dithered depth gradients, no giant pre-baked art.

## Build and run

```sh
git clone https://github.com/apoorvdarshan/abysm.git
cd abysm
open Abysm.xcodeproj
```

1. Open `Abysm.xcodeproj` in Xcode 27.1 or newer (for iPhone Duo's reserved-region APIs).
2. Select the **Abysm** scheme.
3. Run on an iOS **17+** device or simulator (landscape).

The only dependency is the **RevenueCat** Swift package (`purchases-ios-spm`), which Xcode resolves automatically via Swift Package Manager on first open — no manual setup.

<details>
<summary>Website, testing and release instructions</summary>

### Website

The static landing page in `web/` is hosted on Cloudflare Workers. With Wrangler authenticated, build and deploy it from the repository root:

```sh
cd web
npm ci
npm run build
npx wrangler deploy
```

### Testing

```sh
bash scripts/test-ios.sh
```

Builds the Debug app once for a simulator it creates (and deletes afterwards), runs the unit tests, shuts the simulator down and confirms it is shut down, then runs the UI tests on a fresh boot from a cold launch, so the first UI test never races the unit-test host's shutdown. It fails if either suite fails or runs no tests, or if the simulator cannot be confirmed shut down between the suites, and never retries. Results (`UnitTests.xcresult`, `UITests.xcresult` and logs) go to `~/Library/Developer/Xcode/DerivedData/Abysm-simulator-tests/TestResults/`.

- **AbysmTests** (unit): the creature and landmark catalog, zone boundaries and water colour, the free dive vs. the 1,000 m gate, saving and Continue, the paywall's state machine, controls and the depth read-out, VoiceOver behaviour of hidden buttons, diver physics limits, and localization coverage.
- **AbysmUITests** (UI, on the real SpriteKit screens): the title menu, the sound setting across launches, starting a dive, swimming and rising, pause → resume → main menu → Continue, resuming a saved depth, and the "Unlock the Deep" gate (shown, restore checked, dismissed — never bought).

Test runs are offline: in Debug simulator builds launched by XCTest (or with `--ui-testing`), RevenueCat is never configured, so no network, account or purchase is involved. Release and device builds are unaffected. The **iOS tests** workflow runs both suites on GitHub's `xcode-27` runner on demand and before release tag builds.

The release tooling runs from [apoorvdarshan/store-release](https://github.com/apoorvdarshan/store-release), which tests and analyzes it. You can fuzz the pinned release code (release switches and stage gates, release notes, log redaction and the config loader) locally with Atheris against ABYSM's own config (see [`fuzz/`](fuzz/README.md)).

### Releases

GitHub Actions builds, signs and uploads releases, through the shared [apoorvdarshan/store-release](https://github.com/apoorvdarshan/store-release) workflows pinned by commit SHA; Xcode Cloud was removed for ABYSM on 2026-10-14 and must not be re-created. A release tag is exactly `v` + the project's `MARKETING_VERSION` — for version 1.0.1:

```sh
git tag -a v1.0.1 -m "ABYSM 1.0.1"
git push origin v1.0.1
```

The tag runs the tests, then the **iOS Release** workflow, which uploads, updates the listing or submits for review only for the switches you turned on (check the current settings before tagging), and finally creates the GitHub Release (notes from a matching `RELEASE_NOTES.md` section, otherwise generated). Any other `v*` tag fails without releasing anything. With a listing, What's New, screenshot or review switch on, the version (e.g. 1.0.1) must exist in App Store Connect: leave `IOS_CREATE_VERSION` enabled to have the tag run create a missing one, or create it there before tagging. A read-only preflight checks it before anything is built. **Run workflow** on iOS Release only validates a signed build with App Store Connect. See [`store/README.md`](store/README.md) for the switches, secrets, listing metadata and screenshots.

</details>

## 🔗 Links & support

- **Website:** [abysm.apoorvdarshan.com](https://abysm.apoorvdarshan.com/)
- **App Store / rate ABYSM:** [apps.apple.com/app/abysm-dive-the-deep-sea/id6783505799](https://apps.apple.com/app/abysm-dive-the-deep-sea/id6783505799)
- **Privacy:** [abysm.apoorvdarshan.com/#privacy](https://abysm.apoorvdarshan.com/#privacy)
- **Terms:** [abysm.apoorvdarshan.com/#terms](https://abysm.apoorvdarshan.com/#terms)
- **Email support:** [ad13dtu@gmail.com](mailto:ad13dtu@gmail.com?subject=ABYSM%20Support)
- **Email Apoorv:** [apoorvdarshan@gmail.com](mailto:apoorvdarshan@gmail.com?subject=ABYSM%20Support)
- **Source code:** [github.com/apoorvdarshan/abysm](https://github.com/apoorvdarshan/abysm) — a ⭐ helps
- **Report a bug:** [bug report form](https://github.com/apoorvdarshan/abysm/issues/new?template=bug_report.yml)
- **Request a feature:** [feature request form](https://github.com/apoorvdarshan/abysm/issues/new?template=feature_request.yml)
- **X:** [@apoorvdarshan](https://x.com/apoorvdarshan)
- **Instagram:** [@apoorvxi](https://www.instagram.com/apoorvxi/)
- **Product Hunt:** [Upvote for ABYSM](https://www.producthunt.com/products/abysm-2/)

## 🔒 Privacy

ABYSM has no account, no login, no ads, and no advertising or cross-app tracking. Your current dive's depth and position, sound preference, and cached unlock state are stored locally on your device (via `UserDefaults`). The app follows the language selected in iOS and does not store a separate language preference. **RevenueCat** is contacted at launch and for purchase or restore operations; it receives an anonymous app-user ID, purchase and entitlement information, and basic technical information needed to provide and validate "Unlock the Deep." This information is not used for advertising or cross-app tracking. See [RevenueCat's privacy policy](https://www.revenuecat.com/privacy-policy/) for its processing details.

App Store privacy label: **Purchases** (Purchase History) — not linked to your identity, not used for tracking.

## 🤝 Contributing

Bug reports, ideas and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to build, test and submit changes. Report security problems privately as described in [SECURITY.md](SECURITY.md).

## 📜 License

ABYSM is released under the [MIT License](LICENSE). The Press Start 2P font is under the SIL Open Font License 1.1; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---

<p align="center"><sub>Made with ☕ and an unreasonable fondness for anglerfish.</sub></p>
