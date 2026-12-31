<p align="center">
  <img src="./assets/notebook.webp" width="100%" alt="Tamz’s notebook — Trying things. Breaking things. Learning things.">
</p>

<h1 align="center">Timtamz DevTools</h1>
<p align="center">
  14 free tools for everyday tasks, Web3, design and coding.<br>
  Your input stays in your browser.
</p>
<p align="center">
  <a href="https://timtaamz-devtools.vercel.app/"><strong>Open DevTools ↗</strong></a> ·
  <a href="#advanced-tools">Advanced tools</a> ·
  <a href="#development">Development</a> ·
  <a href="https://github.com/timtaamz/timtaamz-devtools/issues">Report a bug</a>
</p>

## What would you like to make today?

Pick a tool and click **Try example** to see a working result. Then replace the sample with your own input.

| Task | Tool | Result |
| --- | --- | --- |
| Share a link | **QR Code Generator** | A scannable PNG you can download |
| Estimate an Ethereum fee | **Gas Calculator** | An estimate in ETH based on the gas units and Gwei price you enter |
| Check a mint schedule | **Mint Time Converter** | Dates and times in UTC, WIB, WITA and WIT |
| Find matching colors | **Color Palette** | Five shades with HEX codes |

> [!TIP]
> A mint scheduled for **1 January 2027 at 18:00 UTC** starts on **2 January at 01:00 WIB** in Jakarta. Try the example in Mint Time Converter to see where the date changes.

## Advanced tools

Press <kbd>Ctrl</kbd> + <kbd>K</kbd> or <kbd>⌘</kbd> + <kbd>K</kbd> to search by name or task.

| Category | Tool | What it does |
| --- | --- | --- |
| **Web3** | Address Checker | Checks EVM address format and checksum. |
| | Unit Converter | Converts between ETH, Gwei and Wei without rounding. |
| | ABI Decoder | Reads contract parameters from hexadecimal data. |
| **Design** | Color Studio | Shows HEX, RGB, HSL and contrast against black and white. |
| | Markdown Studio | Previews Markdown for a README. |
| **Coding** | JSON Studio | Formats JSON and checks for errors. |
| | Base64 Studio | Encodes and decodes UTF-8 text. |
| | Regex Playground | Finds patterns such as email addresses. |
| | Timestamp Converter | Converts between Unix timestamps and ISO dates. |
| | Hash Generator | Generates SHA-256 and Keccak-256 hashes. |

> [!IMPORTANT]
> Never enter a seed phrase or private key. Address Checker cannot verify the recipient’s identity.

<details>
<summary><strong>Tool limitations</strong></summary>

- Gas Calculator uses manual prices. Actual fees may vary.
- ABI Decoder supports `uint256`, `int256`, `address`, `bool`, `bytes32`, `string` and `bytes`. Check the parameter types and order against the contract.
- Hash Generator uses Web Crypto for SHA-256. Keccak-256 differs from SHA3-256.
- Regex Playground displays up to 200 matches. Complex patterns can still slow down your browser.
- Timestamp Converter treats absolute values below 100 billion as Unix seconds and larger or equal values as milliseconds.
- Markdown Studio escapes raw HTML and supports a subset of Markdown.

</details>

## Development

<details>
<summary><strong>Run locally</strong></summary>

Install Node.js 20 or later and Python 3. From the repository root, run the following commands.

```sh
npm run check
python3 -m http.server 4173 --directory dist
```

On Windows, use `py -m http.server 4173 --directory dist` if `python3` is unavailable.

Open [localhost:4173](http://localhost:4173) so the browser can load ES modules over HTTP. Rebuild after editing source files.

</details>

<details>
<summary><strong>Testing, builds and contributions</strong></summary>

| Command | Purpose |
| --- | --- |
| `npm test` | Run unit tests. |
| `npm run build` | Copy static assets to `dist/`. |
| `npm run check` | Run tests and build the site. |

GitHub Actions tests and builds pull requests targeting `main`. Download the `timtaamz-devtools-preview` artifact from a successful run or serve the contents of `dist/` on a static host.

Include reproduction steps, expected behavior and actual results in bug reports. Use sample data without credentials or personal information. Add focused tests for fixes and run `npm run check` before opening a pull request.

</details>

---

Illustration from the [Timtaamz profile](https://github.com/timtaamz/timtaamz). The [QR module](./src/qr.mjs) adapts Kazuhiko Arase’s encoder from `qrcode-terminal/vendor/QRCode`.

[MIT License](./LICENSE) © 2027 Timtaamz · [Website](https://timtamz.vercel.app/) · [X](https://x.com/Timtamzz_) · [GitHub](https://github.com/timtaamz)
