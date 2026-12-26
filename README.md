# Japan Income Wall Calculator (`jp-income-wall`)

**Live App**: https://peterkuo.github.io/jp-income-wall/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable calculator for part-time workers in Japan (`JP` region only). Plots the net take-home cliff across Japan's **103 / 106 / 130 / 150万** (¥1.03M–¥1.50M) tax and social insurance thresholds and computes remaining safe shift hours for the year.

> **Disclaimer**: For local estimation reference only — not official tax, social insurance, or legal advice. Calculations model FY2025–2026 (Reiwa 7) Japanese deductions, classic ¥1.03M baseline option, national pension, Tokyo-benchmark NHI, and ~14.8% employee social insurance estimates.

## Features

- **Remaining Safe Shift Hours**: Enter your hourly wage (JPY), year-to-date gross income (万円), shift duration (`4h / 5h / 6h / 8h`), and target ceiling (`103万 / 106万 / 130万 / 150万`) to see remaining safe hours and estimated shifts.
- **Interactive Take-Home Cliff Radar**: Pure SVG chart from ¥800k to ¥2.00M highlighting the social insurance cliff drop (¥1.06M for 51+ employee firms vs. ¥1.30M general dependent cap) and the deadzone ("働き損ゾーン") until break-even recovery.
- **Tax Rule Toggle in Help (`?`)**: Switch between **FY2025–26 Reform** (income tax threshold ¥1.60M, resident tax ¥1.10M) and **Classic Baseline** (¥1.03M / ¥1.00M).
- **100% Local & Offline**: All preferences and inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports Japanese (`ja`) and English (`en`) UI per `(A)`-class region-specific rules (`JP`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/jp-income-wall/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
