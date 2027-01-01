<p align="center">
  <img src="./assets/notebook.svg?v=2" width="100%" alt="Trying things. Breaking things. Learning things.">
</p>

# Timtamz DevTools

What time does a mint start in Jakarta? How much ETH would the transaction cost? Can I turn the link into a QR code?

Timtamz DevTools brings 14 small utilities together in one browser tab. Start with the four featured tools or open **Advanced tools** for ten more. Each one comes with a working example.

[Open Timtamz DevTools](https://timtaamz-devtools.vercel.app/) · [Featured tools](#featured-tools) · [Advanced tools](#advanced-tools) · [Run locally](#run-locally) · [Report a bug](https://github.com/timtaamz/timtaamz-devtools/issues)

## Try a mint schedule

1. Press **Ctrl+K** on Windows or Linux, or **Cmd+K** on macOS, to focus search. Type `mint` and open **Mint Time Converter**.
2. Click **Try example**. It restores the sample inputs and runs the tool, replacing any edits in the form.
3. Compare the dates. **1 January 2027 at 18:00 UTC** becomes **2 January at 01:00 WIB**, **02:00 WITA** and **03:00 WIT**.
4. Enter your own date, select its source time zone and click **Convert time**. Use **Copy result** to take the schedule with you.

Search and category filters work together. If a tool seems missing, clear the search box and select **All**. You can also bookmark an open tool. Its URL contains the tool ID, while your form values stay out of the link.

## Featured tools

Click a tool name to open it directly. The examples below use the built-in sample inputs.

| Tool | Example result | What to watch for |
| --- | --- | --- |
| [QR Code Generator](https://timtaamz-devtools.vercel.app/#qr) | Turn `https://timtamz.vercel.app/` into a QR image and download `timtamz-qr.png`. | Enter nonblank text up to 500 UTF-8 bytes. Some characters take several bytes. |
| [Gas Calculator](https://timtaamz-devtools.vercel.app/#gas) | Estimate a fee from 21,000 gas × 12.5 Gwei. The result is **0.0002625 ETH**. | Supply a positive whole gas count and a positive Gwei price with up to nine decimal places. Prices are manual. |
| [Mint Time Converter](https://timtaamz-devtools.vercel.app/#mint) | Convert 18:00 UTC to **01:00 WIB the next day**. | Choose from UTC, WIB, WITA and WIT. The source zone determines how the input is interpreted. |
| [Color Palette](https://timtaamz-devtools.vercel.app/#palette) | Start with `#3875CB` and get `#162F51`, `#27528E`, `#3875CB`, `#7EA5DD` and `#C3D6EF`. | The tool mixes the base with black and white. Shades can repeat at the extremes. |

## Advanced tools

Open **Advanced tools** below the featured cards or search directly. The examples show selected parts of each result.

### Web3

| Tool | Example result | Limits |
| --- | --- | --- |
| [Address Checker](https://timtaamz-devtools.vercel.app/#address) | Check the sample EVM address and get `"valid": true` plus its checksummed form. | Requires `0x` and 40 hex digits. Only mixed-case input is checked against EIP-55. A valid address says nothing about ownership. |
| [Unit Converter](https://timtaamz-devtools.vercel.app/#units) | Convert 1.25 ETH to `1250000000 GWEI`. | ETH, Gwei and Wei only. Use decimal notation. Values below whole-Wei precision are rejected. |
| [ABI Decoder](https://timtaamz-devtools.vercel.app/#abi) | Decode the sample padded hex word as `uint256` to get `["42"]`. | Supply up to 64 ordered types from `uint256`, `int256`, `address`, `bool`, `bytes32`, `string` and `bytes`. An optional four-byte selector is skipped. |

### Design

| Tool | Example result | Limits |
| --- | --- | --- |
| [Color Studio](https://timtaamz-devtools.vercel.app/#color) | Inspect `#D9AE74` to get RGB (217, 174, 116), HSL and contrast ratios. | Accepts three or six hex digits with an optional `#`. Contrast is measured against black and white. |
| [Markdown Studio](https://timtaamz-devtools.vercel.app/#markdown) | Preview `# Hello, builders` as a heading. **Copy HTML** gives you the rendered markup. | Raw HTML is escaped. The supported subset includes headings through level four, bullets, quotes and fenced code. |

### Coding

| Tool | Example result | Limits |
| --- | --- | --- |
| [JSON Studio](https://timtaamz-devtools.vercel.app/#json) | Format the sample project with `"tools": 14` on its own indented line. | Choose two or four spaces. Standard JSON syntax applies. Comments and trailing commas fail. |
| [Base64 Studio](https://timtaamz-devtools.vercel.app/#base64) | Encode `Hello from Timtamz ✦` as `SGVsbG8gZnJvbSBUaW10YW16IOKcpg==`. | Handles UTF-8 text. Anyone can decode Base64, so keep secrets out. |
| [Regex Playground](https://timtaamz-devtools.vercel.app/#regex) | Find two issue IDs, `DEV-42` and `DEV-108`, with the sample pattern. | Uses JavaScript regular expressions and collects up to 200 matches. Complex patterns can stall the tab. |
| [Timestamp Converter](https://timtaamz-devtools.vercel.app/#timestamp) | Convert `2027-01-01T00:00:00Z` to `1798761600` Unix seconds. | Absolute integer values below 100 billion count as seconds. Larger values and the threshold itself count as milliseconds. Include a zone in date-time strings. |
| [Hash Generator](https://timtaamz-devtools.vercel.app/#hash) | Hash `Build. Break. Explore.` with SHA-256. The digest starts with `0xc8cd6525`. | Text input only. SHA-256 needs Web Crypto in a secure context such as HTTPS or localhost. The other option is Keccak-256, which differs from SHA3-256. |

## Privacy

The tools process input in your browser. Calculations run locally without sending form values to a server. The motion toggle saves your preference in local storage.

Copying a result puts it on your system clipboard. Downloading a QR code saves the encoded content in an image that others can scan. Never paste private keys, seed phrases or credentials.

## Run locally

Use Node.js 20 or later and Python 3. From the repository root, run both commands.

```sh
npm run check
python3 -m http.server 4173 --directory dist
```

On Windows, the server command can also be run as `py -m http.server 4173 --directory dist`. Open [localhost:4173](http://localhost:4173/) and rebuild after editing the source.

| Command | What it runs |
| --- | --- |
| `npm test` | Run the Node.js tests in `tests/*.test.mjs`. |
| `npm run build` | Copy the site into `dist/` and check required assets and imports. |
| `npm run check` | Run the tests, then build if they pass. |

## Repository guide

| Path | Purpose |
| --- | --- |
| [index.html](./index.html) · [src/style.css](./src/style.css) | Page structure, notebook layout, animation and reduced-motion styles. |
| [src/app.mjs](./src/app.mjs) | Tool definitions, sample inputs, search, filters, dialogs and featured calculations. |
| [src/core.mjs](./src/core.mjs) | Shared conversion, validation, hashing and formatting functions. |
| [src/qr.mjs](./src/qr.mjs) | QR encoder used to draw the downloadable image. |
| [assets/notebook.svg](./assets/notebook.svg) · [assets/notebook.webp](./assets/notebook.webp) | Animated README banner and the separate illustration used by the website. |
| [package.json](./package.json) · [scripts/build.mjs](./scripts/build.mjs) | Project commands and static build inputs. |
| [tests/core.test.mjs](./tests/core.test.mjs) · [CI workflow](./.github/workflows/ci.yml) | Core tests and GitHub Actions checks for pull requests to main and pushes to main. |

## Contributing

[Open an issue](https://github.com/timtaamz/timtaamz-devtools/issues) with the tool name, browser, steps to reproduce, expected output and actual output. Use a small, fictional input that someone else can safely try.

For a fix, work on a branch, add a focused test where applicable and run `npm run check`. Try the affected example in the built site before opening a pull request. For layout changes, check both narrow and wide screens.

## License and credits

[MIT License](./LICENSE) © 2027 Timtamz.

The animated notebook comes from the [Timtamz profile](https://github.com/timtaamz/timtaamz). The [QR module](./src/qr.mjs) adapts Kazuhiko Arase’s encoder from `qrcode-terminal/vendor/QRCode` and includes its licensing notices.
