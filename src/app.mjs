import {
  formatJSON,
  hashText,
  decodeABI,
  convertUnit,
  inspectAddress,
  encodeBase64,
  decodeBase64,
  regexMatches,
  timestampInfo,
  colorDetails,
  markdownToHTML,
} from './core.mjs'
const tools = [
  {
    id: 'json',
    title: 'JSON Studio',
    symbol: '{}',
    category: 'DEVELOPER',
    description: 'Validate, format and inspect JSON without sending it anywhere.',
    fields: [
      {
        key: 'source',
        label: 'JSON INPUT',
        kind: 'textarea',
        value: '{"project":"Timtamz","status":"experimental","tools":14}',
      },
      { key: 'indent', label: 'INDENTATION', kind: 'select', value: '2', options: ['2', '4'] },
    ],
    button: 'FORMAT JSON',
    run: (f) => formatJSON(f.source, Number(f.indent)),
  },
  {
    id: 'hash',
    title: 'Hash Generator',
    symbol: '#',
    category: 'SECURITY',
    description: 'Generate SHA-256 or Ethereum-compatible Keccak-256 hashes locally.',
    fields: [
      { key: 'source', label: 'TEXT TO HASH', kind: 'textarea', value: 'Build. Break. Explore.' },
      {
        key: 'algorithm',
        label: 'ALGORITHM',
        kind: 'select',
        value: 'SHA-256',
        options: ['SHA-256', 'Keccak-256'],
      },
    ],
    button: 'GENERATE HASH',
    run: async (f) => await hashText(f.source, f.algorithm),
  },
  {
    id: 'abi',
    title: 'ABI Decoder',
    symbol: '0x',
    category: 'WEB3',
    description:
      'Decode a supported subset of Ethereum ABI parameters. Optional 4-byte selector is detected.',
    fields: [
      {
        key: 'data',
        label: 'HEX-ENCODED ABI DATA',
        kind: 'textarea',
        value: '0x' + (42).toString(16).padStart(64, '0'),
      },
      { key: 'types', label: 'PARAMETER TYPES (COMMA SEPARATED)', value: 'uint256' },
    ],
    button: 'DECODE PARAMETERS',
    run: (f) => JSON.stringify(decodeABI(f.data, f.types), null, 2),
  },
  {
    id: 'units',
    title: 'Unit Converter',
    symbol: 'Ξ',
    category: 'WEB3',
    description: 'Lossless ETH, Gwei and Wei conversion using BigInt.',
    fields: [
      { key: 'amount', label: 'AMOUNT', value: '1.25' },
      { key: 'from', label: 'FROM', kind: 'select', value: 'eth', options: ['eth', 'gwei', 'wei'] },
      { key: 'to', label: 'TO', kind: 'select', value: 'gwei', options: ['wei', 'gwei', 'eth'] },
    ],
    button: 'CONVERT UNITS',
    run: (f) => convertUnit(f.amount, f.from, f.to) + ' ' + f.to.toUpperCase(),
  },
  {
    id: 'address',
    title: 'Address Checker',
    symbol: '@​​',
    category: 'WEB3',
    description: 'Check EVM address structure and EIP-55 mixed-case checksums.',
    fields: [
      { key: 'address', label: 'EVM WALLET ADDRESS', value: '0x52908400098527886E0F7030069857D2E4169EE7' },
    ],
    button: 'CHECK ADDRESS',
    run: (f) => JSON.stringify(inspectAddress(f.address.trim()), null, 2),
  },
  {
    id: 'base64',
    title: 'Base64 Studio',
    symbol: '64',
    category: 'DEVELOPER',
    description: 'Encode or decode UTF-8 text in Base64 format.',
    fields: [
      { key: 'source', label: 'INPUT', kind: 'textarea', value: 'Hello from Timtamz ✦' },
      { key: 'mode', label: 'OPERATION', kind: 'select', value: 'Encode', options: ['Encode', 'Decode'] },
    ],
    button: 'PROCESS BASE64',
    run: (f) => (f.mode === 'Encode' ? encodeBase64(f.source) : decodeBase64(f.source)),
  },
  {
    id: 'regex',
    title: 'Regex Playground',
    symbol: '.*',
    category: 'DEVELOPER',
    description: 'Inspect matches and capture groups. Results are limited to 200 matches.',
    fields: [
      { key: 'source', label: 'TEST CONTENT', kind: 'textarea', value: 'Issue DEV-42\nFix DEV-108' },
      { key: 'pattern', label: 'REGULAR EXPRESSION', value: 'DEV-\\d+' },
      { key: 'flags', label: 'FLAGS', value: 'gi' },
    ],
    button: 'FIND MATCHES',
    run: runRegex,
  },
  {
    id: 'timestamp',
    title: 'Timestamp Converter',
    symbol: '⌚',
    category: 'DEVELOPER',
    description: 'Convert ISO dates, Unix seconds and Unix milliseconds.',
    fields: [
      { key: 'value', label: 'ISO DATE OR UNIX TIMESTAMP', value: '2027-01-01T00:00:00Z' },
      {
        key: 'unit',
        label: 'NUMERIC INPUT UNIT',
        kind: 'select',
        options: ['Auto', 'Seconds', 'Milliseconds'],
        value: 'Auto',
      },
    ],
    button: 'CONVERT TIMESTAMP',
    run: (f) => JSON.stringify(timestampInfo(f.value, f.unit), null, 2),
  },
  {
    id: 'color',
    title: 'Color Studio',
    symbol: '◈',
    category: 'DESIGN',
    description: 'Inspect HEX, RGB, HSL and contrast ratios against white and black.',
    fields: [{ key: 'hex', label: 'HEX COLOR', value: '#D9AE74', placeholder: '#D9AE74' }],
    button: 'ANALYZE COLOR',
    run: (f) => JSON.stringify(colorDetails(f.hex), null, 2),
  },
  {
    id: 'markdown',
    title: 'Markdown Studio',
    symbol: 'MD',
    category: 'DESIGN',
    description: 'Preview basic Markdown in a sanitized, offline-friendly renderer. Raw HTML is escaped.',
    fields: [
      {
        key: 'source',
        label: 'MARKDOWN SOURCE',
        kind: 'textarea',
        value:
          '# Hello, builders\n\n**Timtamz** is an open-source digital lab.\n\n- Explore new tools\n- Stay curious\n\n[Visit GitHub](https://github.com/timtaamz)',
      },
    ],
    button: 'RENDER MARKDOWN',
    run: (f) => markdownToHTML(f.source),
    preview: true,
  },
]
import QRCode from './qr.mjs'
const $ = (selector) => document.querySelector(selector)
function el(tag, text = '') {
  const node = document.createElement(tag)
  node.textContent = text
  return node
}
const zones = ['UTC', 'WIB', 'WITA', 'WIT']
function mint({ time, zone }) {
  const date = new Date(time + 'Z')
  if (!time || !Number.isFinite(+date)) throw Error('Enter the mint date and time.')
  const offsets = [0, 7, 8, 9]
  return zones
    .map((name, i) => {
      const local = new Date(+date + (offsets[i] - offsets[zones.indexOf(zone)]) * 3600000)
      return (
        name +
        '  ' +
        local.toLocaleString('en-GB', {
          timeZone: 'UTC',
          dateStyle: 'medium',
          timeStyle: 'short',
        })
      )
    })
    .join('\n')
}
function gas({ units, price }) {
  if (!/^\d+$/.test(units) || !/^\d+(\.\d{1,9})?$/.test(price))
    throw Error('Enter whole gas units and a price in Gwei with up to nine decimal places.')
  const total = BigInt(units) * BigInt(convertUnit(price, 'gwei', 'wei'))
  if (!total) throw Error('Gas units and price must both be greater than zero.')
  return convertUnit(String(total), 'wei', 'eth') + ' ETH\n' + units + ' gas × ' + price + ' Gwei'
}
function palette({ base }) {
  const { r, g, b } = colorDetails(base)
  return [-0.6, -0.3, 0, 0.35, 0.7]
    .map(
      (t) =>
        '#' +
        [r, g, b]
          .map((c) =>
            Math.round(c * (1 - Math.abs(t)) + 255 * Math.max(0, t))
              .toString(16)
              .padStart(2, '0'),
          )
          .join('')
          .toUpperCase(),
    )
    .join('\n')
}
function qr({ source }, panel) {
  const bytes = new TextEncoder().encode(source)
  if (!source.trim() || bytes.length > 500) throw Error('Enter text or a link up to 500 bytes.')
  const code = new QRCode(0, 0)
  code.addData(String.fromCharCode(...bytes))
  code.make()
  const canvas = el('canvas')
  canvas.width = canvas.height = (code.moduleCount + 8) * 8
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = 'black'
  code.modules.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (dark) ctx.fillRect((x + 4) * 8, (y + 4) * 8, 8, 8)
    }),
  )
  const link = el('a', 'Download QR code (.png)')
  link.download = 'timtamz-qr.png'
  link.href = canvas.toDataURL()
  panel.append(canvas, link)
  return source
}
function runRegex(fields) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./regex-worker.mjs', import.meta.url), { type: 'module' })
    function finish(value, error) {
      clearTimeout(timer)
      worker.terminate()
      error ? reject(Error(error)) : resolve(value)
    }
    const timer = setTimeout(
      () => finish(null, 'Pattern took too long. Simplify it or shorten the text.'),
      1600,
    )
    worker.onmessage = (e) => finish(e.data.value, e.data.error)
    worker.onerror = () => finish(null, 'This browser could not run the regex worker.')
    worker.postMessage(fields)
  })
}
const featured = [
  {
    id: 'qr',
    title: 'QR Code Generator',
    category: 'Everyday',
    description: 'Turn a link or text into a scannable QR code and download it as a PNG.',
    fields: [{ key: 'source', label: 'Link or text', value: 'https://timtamz.vercel.app/' }],
    button: 'Generate QR code',
    run: qr,
  },
  {
    id: 'gas',
    title: 'Gas Calculator',
    category: 'Web3',
    description: 'Estimate an Ethereum transaction fee using your own gas usage and price.',
    fields: [
      { key: 'units', label: 'Estimated gas units', value: '21000' },
      { key: 'price', label: 'Price per gas unit (Gwei)', value: '12.5' },
    ],
    button: 'Calculate fee',
    run: gas,
  },
  {
    id: 'mint',
    title: 'Mint Time Converter',
    category: 'Web3',
    description: 'See the mint date and time in UTC and all three Indonesian time zones.',
    fields: [
      { key: 'time', kind: 'datetime-local', label: 'Date and time', value: '2027-01-01T18:00' },
      { key: 'zone', label: 'Source time zone', kind: 'select', options: zones, value: 'UTC' },
    ],
    button: 'Convert time',
    run: mint,
  },
  {
    id: 'palette',
    title: 'Color Palette',
    category: 'Design',
    description: 'Pick a base color to generate five shades with their HEX codes.',
    fields: [{ key: 'base', kind: 'color', label: 'Base color', value: '#3875cb' }],
    button: 'Generate palette',
    run: palette,
  },
]
const hints = {
  json: 'Format messy JSON and check it for errors.',
  hash: 'Create a digital fingerprint of text to compare two versions.',
  abi: 'Enter types in order, separated by commas. Supports uint256, int256, bool, address, bytes32, string and bytes.',
  units: 'Convert between ETH, Gwei and Wei without rounding.',
  address: 'Check an Ethereum address for formatting errors. This cannot verify who owns it.',
  base64: 'Encode UTF-8 text or decode standard Base64. Choose the operation below.',
  regex: 'Search all matches. Use a pattern without surrounding slashes. Shows up to 200 matches.',
  timestamp:
    'ISO dates without an offset use UTC. Auto treats numbers below 100 billion in magnitude as seconds. Select the unit to override.',
  color: 'Check RGB, HSL and contrast against black and white.',
  markdown: 'Preview Markdown before adding it to your README.',
}
for (const t of tools) {
  t.description = hints[t.id]
  t.category = { WEB3: 'Web3', DESIGN: 'Design' }[t.category] || 'Coding'
}
const all = [...featured, ...tools]
let category = 'All'
function render() {
  const query = $('#search').value.toLowerCase().trim()
  function list(node, items) {
    node.replaceChildren()
    for (const t of items) {
      if (category !== 'All' && category !== t.category) continue
      const searchable = [t.id, t.title, t.description, t.button, t.category].join(' ').toLowerCase()
      if (!query.split(/\s+/).every((word) => searchable.includes(word))) continue
      const card = el('button')
      card.dataset.tool = t.id
      card.style.setProperty('--order', Math.min(node.childElementCount, 5))
      card.style.setProperty('--paper', ['#fff0c3', '#fffdf6', '#f1eada', '#fffaf0'][all.indexOf(t) % 4])
      card.append(el('small', t.category), el('strong', t.title), el('span', t.description), el('b', 'Open'))
      card.onclick = () => (location.hash = t.id)
      node.append(card)
    }
  }
  list($('#cards'), all)
  $('#empty').hidden = !!$('#cards').childElementCount
}
for (const name of ['All', 'Everyday', 'Web3', 'Design', 'Coding']) {
  const btn = el('button', name)
  btn.setAttribute('aria-pressed', name === category)
  btn.onclick = () => {
    category = name
    for (const b of $('nav').children) b.setAttribute('aria-pressed', b === btn)
    render()
  }
  $('nav').append(btn)
}
$('#search').oninput = render
$('#clearSearch').onclick = () => {
  $('#search').value = ''
  $('nav button').click()
  $('#search').focus()
}
$('#search').onkeydown = (e) => {
  if (e.key === 'Enter' && document.querySelectorAll('[data-tool]').length === 1) $('[data-tool]').click()
}
const dialog = $('dialog')
function openTool() {
  const t = all.find((item) => item.id === location.hash.slice(1))
  if (!t) {
    dialog.close()
    return
  }
  document.title = t.title + ' · Timtamz Devtools'
  $('#title').textContent = t.title
  $('#category').textContent = t.category
  $('#hint').textContent = t.description
  $('#status').textContent = ''
  const form = el('form'),
    result = el('section'),
    actions = el('div')
  for (const def of t.fields) {
    const label = el('label', def.label)
    const field = el(def.options ? 'select' : def.kind === 'textarea' ? 'textarea' : 'input')
    if (field.tagName === 'INPUT') field.type = def.kind || 'text'
    for (const option of def.options || []) field.append(el('option', option))
    field.name = def.key
    field.value = def.value
    field.required = def.key !== 'flags'
    label.append(field)
    form.append(label)
  }
  result.setAttribute('aria-label', 'Result')
  result.setAttribute('aria-live', 'polite')
  result.setAttribute('tabindex', '-1')
  const run = el('button', t.button),
    example = el('button', 'Run example')
  const reset = el('button', 'Clear input')
  reset.type = 'button'
  reset.onclick = () => {
    for (const f of form.querySelectorAll('input,textarea')) f.value = f.type === 'color' ? '#000000' : ''
    form.oninput()
    form.elements[0].focus()
  }
  example.type = 'button'
  example.onclick = () => {
    for (const def of t.fields) form.elements.namedItem(def.key).value = def.value
    form.requestSubmit()
  }
  const copyLink = el('button', 'Copy link')
  copyLink.type = 'button'
  copyLink.onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href)
      copyLink.textContent = 'Link copied ✓'
    } catch {
      $('#status').textContent = 'Your browser blocked clipboard access.'
    }
  }
  actions.append(run, example, reset, copyLink)
  form.append(actions)
  $('#workbench').replaceChildren(form, result)
  let version = 0
  form.oninput = () => {
    version++
    result.replaceChildren()
    $('#status').textContent = ''
  }
  form.onsubmit = async (e) => {
    e.preventDefault()
    const ticket = ++version
    result.replaceChildren()
    $('#status').textContent = 'Working…'
    try {
      const text = await t.run(Object.fromEntries(new FormData(form)), result)
      if (ticket !== version || !form.isConnected) return
      $('#status').textContent = 'Result ready'
      if (t.preview) {
        const preview = el('article')
        preview.innerHTML = text
        result.append(preview)
      } else if (t.id === 'palette') {
        for (const hex of text.split('\n')) {
          const line = el('div', hex)
          line.style.borderLeft = '70px solid ' + hex
          result.append(line)
        }
      } else if (t.id !== 'qr') result.append(el('pre', text))
      {
        const copy = el('button', t.preview ? 'Copy HTML' : 'Copy result')
        copy.onclick = async () => {
          try {
            await navigator.clipboard.writeText(text)
            copy.textContent = 'Copied ✓'
          } catch {
            const manual = el('textarea')
            manual.value = text
            manual.readOnly = true
            manual.setAttribute('aria-label', 'Copy manually')
            copy.replaceWith(manual)
            manual.select()
            $('#status').textContent = 'Copy the selected result manually.'
          }
        }
        result.append(copy)
      }
    } catch (err) {
      if (ticket !== version || !form.isConnected) return
      $('#status').textContent = 'Check your input'
      const error = el('p', err.message || 'Could not process this input.')
      error.setAttribute('role', 'alert')
      result.replaceChildren(error)
    }
    result.focus({ preventScroll: true })
    result.scrollIntoView({ block: 'nearest' })
  }
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
$('#close').onclick = () => dialog.close()
dialog.onclose = () => {
  if (dialog.open) return
  document.title = 'Timtamz • Devtools'
  if (location.hash) history.replaceState(null, '', location.pathname + location.search)
}
window.onhashchange = openTool
window.onkeydown = (e) => {
  if (!dialog.open && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    $('#search').select()
  }
}
render()
openTool()

const motion = $('#motion')
function setPaused(paused) {
  document.documentElement.classList.toggle('paused', paused)
  motion.setAttribute('aria-pressed', String(paused))
  motion.textContent = paused ? 'Resume motion' : 'Pause motion'
}
try {
  setPaused(localStorage.getItem('devtools-motion') === 'paused')
} catch {}
motion.onclick = () => {
  const paused = !document.documentElement.classList.contains('paused')
  setPaused(paused)
  try {
    localStorage.setItem('devtools-motion', paused ? 'paused' : 'running')
  } catch {}
}
