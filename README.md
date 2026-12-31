# Timtamz Toolbox

14 browser utilities with Indonesian instructions and runnable examples. The notebook illustration comes from the Timtaamz profile. QR encoding uses a local ES module adapted from qrcode-terminal/vendor/QRCode.

## Utilities

| Tool | Purpose |
| --- | --- |
| Bikin QR Code | Download a QR code as PNG |
| Kalkulator Gas | Estimate ETH fees with manual Gwei input |
| Waktu Mint | Convert UTC, WIB, WITA and WIT |
| Palet Warna | Generate five shades from one color |
| JSON Studio | Validate and format JSON |
| Hash Generator | SHA-256 and Ethereum-compatible Keccak-256 |
| ABI Decoder | Decode supported Ethereum ABI types |
| Unit Converter | Lossless Wei / Gwei / ETH conversion |
| Address Checker | EVM format and EIP-55 checksum validation |
| Base64 Studio | Encode / decode UTF-8 |
| Regex Playground | Inspect regular expression matches |
| Timestamp Converter | Convert Unix and ISO dates |
| Color Studio | HEX, RGB, HSL and contrast inspection |
| Markdown Studio | Render a safe subset of Markdown |

The workbench is mobile responsive, keyboard accessible, and includes reduced-motion support. Input is processed locally in the browser. The application does not require sign-in, project verification, private keys or remote APIs.

## Development

Use Node.js 20 or newer. No runtime npm dependencies are required.

~~~sh
npm test
npm run build
python3 -m http.server 4173 --directory dist
~~~

Open http://localhost:4173 to see the static preview. Browser ES modules need a static server, not a file:// URL.

## CI preview

The pull-request workflow runs unit tests and a static build. On success, the GitHub Actions run includes an artifact named `timtaamz-devtools-preview` containing the `dist/` site. This artifact is **not** a deployed public URL. To review on desktop or mobile, download the artifact and serve it using a local HTTP server. No production deployment is configured.

## Limitations and safety

- SHA-256 relies on the browser's Web Crypto; Keccak-256 is implemented locally, and is different from SHA3-256.
- ABI Decoder supports uint256, int256, address, bool, bytes32, string and bytes. It is not a complete ABI interpreter; verify the parameter types independently.
- Complex regular expressions can cause performance issues in the browser even with a 200-match output limit.
- Numeric timestamps below an absolute value of 100 billion are interpreted as Unix seconds, otherwise milliseconds.
- Markdown Studio escapes raw HTML, and is intentionally not a complete CommonMark implementation.
- Never enter seed phrases or private keys into untrusted software.

## Static hosting (manual after approval)

Use `npm run build` and publish the `dist/` directory to any static hosting service. No deployment action runs from this repository.

## Contributing

Open an issue describing the problem and expected behavior. Include focused tests with a bug fix and run `npm test` and `npm run build` before submitting a PR. Do not share credentials or private user data.

## License

[MIT License](./LICENSE) © 2027 TIMTAAMZ.

[Website](https://timtamz.vercel.app/) · [X](https://x.com/Timtamzz_) · [GitHub](https://github.com/timtaamz)

