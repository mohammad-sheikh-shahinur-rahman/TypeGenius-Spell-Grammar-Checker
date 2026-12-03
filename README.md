# TypeGenius

<p align="center">
  <img src="imgs/icons/app_icon_128x128.png" alt="TypeGenius logo" width="112">
</p>

<p align="center">
  <strong>Bengali spelling and grammar suggestions, right where you write.</strong><br>
  বাংলা লেখার সঙ্গে সঙ্গে বানান ও ব্যাকরণ পরীক্ষা করুন।
</p>

<p align="center">
  Chrome Extension · Manifest V3 · বাংলা
</p>

TypeGenius is a Chrome extension that checks Bengali text in supported fields and shows spelling or grammar suggestions alongside your writing. It is built for everyday web forms, editors, and text areas, with controls for how and where checking is enabled.

## What it can do

- Check Bengali text in `textarea`, `input[type="text"]`, `input[type="search"]`, and `contenteditable` elements.
- Show spelling or grammar suggestions using the TypeGenius checking service.
- Enable or disable checking globally, or for the current website.
- Add words to your personal dictionary, ignore words, and choose how many suggestions to display.
- Toggle error statistics and other checking preferences from the popup.
- Keep server-side text-storage permission off by default, with an explicit opt-in control.

## Install in Chrome

1. Download or clone this repository.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode**.
4. Choose **Load unpacked** and select the repository folder containing `manifest.json`.
5. Pin TypeGenius from Chrome's Extensions menu for quick access.

No build step or package installation is required. After changing files, use the extension's **Reload** button on `chrome://extensions`.

## Use it

1. Open a webpage and focus a supported text field.
2. Type or edit Bengali text; TypeGenius requests suggestions from its configured checking service.
3. Select a suggestion to apply it, or use the popup to adjust checking and website preferences.

The extension's popup lets you control global and current-site behavior, grammar checking, error statistics, dictionary/ignore options, and the suggestion count.

## Privacy and permissions

**Text checking requires sending the text being checked to the configured API.** The **“পরীক্ষার লেখা সংরক্ষণে সম্মতি”** setting controls the `permissionToStoreData` value sent with a request; it defaults to `false`. Turning it off does not disable spell checking or prevent the text from being transmitted for analysis.

Preferences such as the personal dictionary and feature toggles are stored with Chrome's `storage.sync`. The extension requests `storage`, `tabs`, and HTTP/HTTPS host access so it can provide its popup settings and work on webpages. Its checking service URL is configured in [`js/config.js`](js/config.js); the current setup does not require an API key.

## Project layout

```text
.
├── _locales/              # Bengali and English extension strings
├── css/                   # Popup styles
├── fonts/                 # Bengali font assets
├── html/                  # Extension options page
├── imgs/icons/            # Brand, status, and interface icons
├── js/
│   ├── background.js      # Settings initialization and API requests
│   ├── content.js         # Content-script entry point
│   ├── popup.js           # Popup preferences and controls
│   ├── common/            # Shared DOM, cursor, and UI helpers
│   └── solutions/         # In-page checking and suggestion UI
├── manifest.json          # Chrome Manifest V3 configuration
└── popup.html             # Extension popup
```

## Configuration

The production checking endpoint and extension version are set in [`js/config.js`](js/config.js). The background service validates requests and responses, limits concurrent requests, and applies a timeout. The extension's defaults and request behavior are implemented in [`js/background.js`](js/background.js).

## npm distribution

The source is also published to GitHub Packages as an npm package:

```sh
npm install --registry=https://npm.pkg.github.com @mohammad-sheikh-shahinur-rahman/typegenius-spell-grammar-checker@1.1.4
```

This package contains the Chrome extension files; it is a distribution package, not a Node.js library. To load it in Chrome, select the installed package directory (the directory containing `manifest.json`) through **Load unpacked**.

## Troubleshooting

- **No suggestion appears:** Confirm TypeGenius is enabled for the website and that the field is supported. Suggestions also depend on the checking service returning a match.
- **The extension card still shows old branding:** Reload the unpacked extension in `chrome://extensions`; if the card itself remains stale, refresh that page.
- **The popup is unavailable on a page:** Some browser-internal pages do not allow extensions to run.

## Contributing

Keep changes focused, preserve the existing extension structure, and test behavior in Chrome by loading the repository as an unpacked extension.

## License

No license file is currently included. Please contact the repository owner before redistributing or reusing this project.
