// Timtamz DevTools — dependency-free browser utilities.
// User input remains in the browser. No network requests.
const MASK = (1n << 64n) - 1n
const ROT = [0, 1, 62, 28, 27, 36, 44, 6, 55, 20, 3, 10, 43, 25, 39, 41, 45, 15, 21, 8, 18, 2, 61, 56, 14]
const RC = [
  '0000000000000001',
  '0000000000008082',
  '800000000000808A',
  '8000000080008000',
  '000000000000808B',
  '0000000080000001',
  '8000000080008081',
  '8000000000008009',
  '000000000000008A',
  '0000000000000088',
  '0000000080008009',
  '000000008000000A',
  '000000008000808B',
  '800000000000008B',
  '8000000000008089',
  '8000000000008003',
  '8000000000008002',
  '8000000000000080',
  '000000000000800A',
  '800000008000000A',
  '8000000080008081',
  '8000000000008080',
  '0000000080000001',
  '8000000080008008',
].map((x) => BigInt('0x' + x))
function rot(x, n) {
  const b = BigInt(n)
  return b === 0n ? x : ((x << b) | (x >> (64n - b))) & MASK
}
function keccakF(a) {
  for (const rc of RC) {
    const c = Array.from({ length: 5 }, (_, x) => a[x] ^ a[x + 5] ^ a[x + 10] ^ a[x + 15] ^ a[x + 20])
    for (let x = 0; x < 5; x++) {
      const d = c[(x + 4) % 5] ^ rot(c[(x + 1) % 5], 1)
      for (let y = 0; y < 5; y++) a[x + 5 * y] ^= d
    }
    const b = Array(25).fill(0n)
    for (let x = 0; x < 5; x++)
      for (let y = 0; y < 5; y++) b[y + 5 * ((2 * x + 3 * y) % 5)] = rot(a[x + 5 * y], ROT[x + 5 * y])
    for (let x = 0; x < 5; x++)
      for (let y = 0; y < 5; y++)
        a[x + 5 * y] = (b[x + 5 * y] ^ (~b[((x + 1) % 5) + 5 * y] & b[((x + 2) % 5) + 5 * y])) & MASK
    a[0] ^= rc
  }
}
export function keccak256(input) {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : new Uint8Array(input)
  const padded = Array.from(bytes)
  padded.push(1)
  while (padded.length % 136) padded.push(0)
  padded[padded.length - 1] |= 128
  const a = Array(25).fill(0n)
  for (let offset = 0; offset < padded.length; offset += 136) {
    for (let i = 0; i < 136; i++) a[Math.floor(i / 8)] ^= BigInt(padded[offset + i]) << BigInt((i % 8) * 8)
    keccakF(a)
  }
  const output = []
  for (let i = 0; i < 32; i++) output.push(Number((a[Math.floor(i / 8)] >> BigInt((i % 8) * 8)) & 255n))
  return '0x' + output.map((x) => x.toString(16).padStart(2, '0')).join('')
}
export async function hashText(value, algorithm = 'SHA-256') {
  if (algorithm === 'Keccak-256') return keccak256(value)
  if (algorithm !== 'SHA-256') throw new Error('Unsupported hash algorithm.')
  const result = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return '0x' + Array.from(new Uint8Array(result), (x) => x.toString(16).padStart(2, '0')).join('')
}
export function formatJSON(value, indent = 2) {
  // Preserve numeric literals, key order and escaped string content.
  JSON.parse(value)
  const gap = ' '.repeat(indent),
    tokens = value.match(/"(?:\\.|[^"\\])*"|[^\s\[\]{}:,"]+|[\[\]{}:,]/g)
  let depth = 0,
    out = ''
  const newline = () => '\n' + gap.repeat(depth)
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    if (token === '{' || token === '[') {
      out += token
      if (tokens[i + 1] === (token === '{' ? '}' : ']')) out += tokens[++i]
      else {
        depth++
        out += newline()
      }
    } else if (token === '}' || token === ']') {
      depth--
      out += newline() + token
    } else if (token === ',') out += ',' + newline()
    else if (token === ':') out += ': '
    else out += token
  }
  return out
}
const HEX_ADDRESS = /^0x[0-9a-fA-F]{40}$/
export function checksumAddress(value) {
  if (!HEX_ADDRESS.test(value)) throw new Error('Expected a 20-byte EVM address starting with 0x.')
  const address = value.slice(2).toLowerCase(),
    hash = keccak256(address).slice(2)
  let out = '0x'
  for (let i = 0; i < 40; i++) out += parseInt(hash[i], 16) >= 8 ? address[i].toUpperCase() : address[i]
  return out
}
export function inspectAddress(value) {
  const shape = HEX_ADDRESS.test(value)
  if (!shape) return { valid: false, reason: 'Address must be 0x followed by 40 hexadecimal characters.' }
  const body = value.slice(2),
    mixed = body !== body.toLowerCase() && body !== body.toUpperCase()
  const checksum = checksumAddress(value)
  const valid = !mixed || value === checksum
  return { valid, checksum, reason: valid ? 'Valid EVM address.' : 'Mixed-case EIP-55 checksum mismatch.' }
}
const UNIT_DECIMALS = { wei: 0, gwei: 9, eth: 18 }
export function convertUnit(value, from, to) {
  if (!(from in UNIT_DECIMALS) || !(to in UNIT_DECIMALS)) throw new Error('Choose wei, gwei or ETH.')
  const match = String(value)
    .trim()
    .match(/^(-?)(\d+)(?:\.(\d+))?$/)
  if (!match) throw new Error('Enter a decimal number without scientific notation.')
  const decimals = match[3] || '',
    power = UNIT_DECIMALS[from]
  if (decimals.length > power && /[1-9]/.test(decimals.slice(power)))
    throw new Error('Value has greater precision than the selected unit.')
  const n = BigInt(match[2] + decimals.slice(0, power).padEnd(power, '0')) * (match[1] === '-' ? -1n : 1n)
  const outPower = UNIT_DECIMALS[to],
    absolute = n < 0n ? -n : n,
    sign = n < 0n ? '-' : ''
  if (outPower === 0) return sign + absolute.toString()
  const digits = absolute.toString().padStart(outPower + 1, '0')
  const whole = digits.slice(0, -outPower),
    fraction = digits.slice(-outPower).replace(/0+$/, '')
  return sign + whole + (fraction ? '.' + fraction : '')
}
export function encodeBase64(value) {
  const b = new TextEncoder().encode(value)
  let binary = ''
  for (const item of b) binary += String.fromCharCode(item)
  return btoa(binary)
}
export function decodeBase64(value) {
  const s = value.trim()
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(s))
    throw new Error('Invalid Base64 input.')
  const binary = atob(s),
    bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}
export function regexMatches(value, pattern, flags = 'g') {
  const re = new RegExp(pattern, flags.includes('g') ? flags : flags + 'g')
  const matches = []
  let m
  while ((m = re.exec(value)) !== null) {
    matches.push({ index: m.index, match: m[0], groups: m.slice(1) })
    if (matches.length > 200) break
    if (m[0] === '')
      re.lastIndex += (re.unicode || re.unicodeSets) && value.codePointAt(re.lastIndex) > 65535 ? 2 : 1
  }
  return {
    count: Math.min(200, matches.length),
    matches: matches.slice(0, 200),
    truncated: matches.length > 200,
  }
}
export function timestampInfo(value, unit = 'Auto') {
  const text = String(value).trim()
  if (!text) throw new Error('Enter a timestamp or ISO date.')
  let ms
  if (/^-?\d+$/.test(text)) {
    const num = Number(text)
    if (!Number.isSafeInteger(num)) throw new Error('Timestamp outside the safe integer range.')
    ms = unit === 'Seconds' || (unit === 'Auto' && Math.abs(num) < 1e11) ? num * 1000 : num
  } else {
    const parts = text.match(
      /^(\d{4})-(\d\d)-(\d\d)(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)?)?$/i,
    )
    if (
      !parts ||
      !Number.isFinite(Date.parse(text.slice(0, 10))) ||
      new Date(text.slice(0, 10)).toISOString().slice(0, 10) !== text.slice(0, 10)
    )
      throw Error('Enter a valid ISO date such as 2027-01-01T00:00:00Z.')
    ms = Date.parse(/T/i.test(text) && !/(Z|[+-]\d\d:\d\d)$/i.test(text) ? text + 'Z' : text)
  }
  const d = new Date(ms)
  if (Number.isNaN(d.getTime())) throw new Error('Invalid date or timestamp.')
  return {
    iso: d.toISOString(),
    unixSeconds: Math.floor(ms / 1000),
    unixMilliseconds: ms,
    utc: d.toUTCString(),
  }
}
export function hexToRgb(value) {
  const clean = value.trim().replace(/^#/, '')
  if (!/^(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(clean))
    throw new Error('Enter a valid #RGB or #RRGGBB hex color.')
  const hex =
    clean.length === 3
      ? clean
          .split('')
          .map((s) => s + s)
          .join('')
      : clean
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
    hex: '#' + hex.toUpperCase(),
  }
}
export function rgbToHsl(r, g, b) {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    delta = max - min
  let h = 0,
    s = 0,
    l = (max + min) / 2
  if (delta) {
    s = delta / (1 - Math.abs(2 * l - 1))
    switch (max) {
      case r:
        h = ((g - b) / delta) % 6
        break
      case g:
        h = (b - r) / delta + 2
        break
      default:
        h = (r - g) / delta + 4
    }
    h *= 60
    if (h < 0) h += 360
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) }
}
export function colorDetails(hex) {
  const rgb = hexToRgb(hex),
    hsl = rgbToHsl(rgb.r, rgb.g, rgb.b)
  const rgbArray = [rgb.r, rgb.g, rgb.b].map((v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const luminance = 0.2126 * rgbArray[0] + 0.7152 * rgbArray[1] + 0.0722 * rgbArray[2]
  return {
    ...rgb,
    hsl,
    contrastWhite: +(1.05 / (luminance + 0.05)).toFixed(2),
    contrastBlack: +((luminance + 0.05) / 0.05).toFixed(2),
  }
}
export function escapeHTML(value) {
  return String(value).replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  )
}
function inlineMarkdown(value) {
  const tokens = /\x60([^\x60]+)\x60|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g
  let out = '',
    index = 0
  for (const m of value.matchAll(tokens)) {
    out += escapeHTML(value.slice(index, m.index))
    index = m.index + m[0].length
    if (m[1]) out += '<code>' + escapeHTML(m[1]) + '</code>'
    else if (m[3]) {
      try {
        const u = new URL(m[3])
        out +=
          '<a target="_blank" rel="noopener noreferrer" href="' +
          escapeHTML(u.href) +
          '">' +
          escapeHTML(m[2]) +
          '</a>'
      } catch {
        out += escapeHTML(m[0])
      }
    } else out += m[4] ? '<strong>' + escapeHTML(m[4]) + '</strong>' : '<em>' + escapeHTML(m[5]) + '</em>'
  }
  return out + escapeHTML(value.slice(index))
}
export function markdownToHTML(text) {
  const lines = String(text).replace(/\r\n?/g, '\n').split('\n'),
    output = []
  let list = false,
    code = false
  for (const line of lines) {
    if (line.trim().startsWith(String.fromCharCode(96).repeat(3))) {
      if (list) {
        output.push('</ul>')
        list = false
      }
      output.push(code ? '</code></pre>' : '<pre><code>')
      code = !code
      continue
    }
    if (code) {
      output.push(escapeHTML(line) + '\n')
      continue
    }
    const item = line.match(/^\s*[-*]\s+(.+)$/)
    if (item) {
      if (!list) {
        output.push('<ul>')
        list = true
      }
      output.push('<li>' + inlineMarkdown(item[1]) + '</li>')
      continue
    }
    if (list) {
      output.push('</ul>')
      list = false
    }
    if (!line.trim()) continue
    const heading = line.match(/^(#{1,4})\s+(.+)$/)
    if (heading)
      output.push(
        '<h' + heading[1].length + '>' + inlineMarkdown(heading[2]) + '</h' + heading[1].length + '>',
      )
    else if (/^>\s?/.test(line))
      output.push('<blockquote>' + inlineMarkdown(line.replace(/^>\s?/, '')) + '</blockquote>')
    else output.push('<p>' + inlineMarkdown(line) + '</p>')
  }
  if (list) output.push('</ul>')
  if (code) output.push('</code></pre>')
  return output.join('\n')
}
function requireHex(value) {
  const clean = String(value).trim().replace(/^0x/, '')
  if (!/^[0-9a-fA-F]*$/.test(clean) || clean.length % 2)
    throw new Error('Hex data must have an even number of hex characters.')
  return clean.toLowerCase()
}
function hexAsText(hex) {
  const bytes = Uint8Array.from(hex.match(/.{2}/g) || [], (b) => parseInt(b, 16))
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}
export function decodeABI(data, types) {
  let hex = requireHex(data)
  const items = String(types)
    .split(',')
    .map((s) => s.trim())
  if (items.some((item) => !item)) throw new Error('Enter at least one ABI type.')
  if (hex.length % 64 === 8) hex = hex.slice(8)
  if (hex.length % 64 !== 0)
    throw new Error('ABI data must contain complete 32-byte words (optional 4-byte selector).')
  if (hex.length > items.length * 64 && !items.some((x) => x === 'bytes' || x === 'string'))
    throw Error('Extra ABI words. Check the parameter types.')
  if (hex.length < items.length * 64) throw new Error('Not enough data for the specified parameters.')
  if (items.length > 64) throw new Error('Too many parameters.')
  return items.map((type, i) => {
    const word = hex.slice(i * 64, (i + 1) * 64),
      n = BigInt('0x' + word)
    if (type === 'address') {
      if (!/^0{24}/.test(word)) throw new Error('Address word is not left-padded correctly.')
      return '0x' + word.slice(24)
    }
    if (type === 'bool') {
      if (n !== 0n && n !== 1n) throw new Error('Boolean must be 0 or 1.')
      return n === 1n
    }
    if (type === 'uint256') return n.toString()
    if (type === 'int256') return (n >= 1n << 255n ? n - (1n << 256n) : n).toString()
    if (type === 'bytes32') return '0x' + word
    if (type === 'string' || type === 'bytes') {
      if (n > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('Dynamic offset is too large.')
      const offset = Number(n) * 2
      if (offset < items.length * 64 || offset % 64 !== 0 || offset + 64 > hex.length)
        throw new Error('Invalid dynamic ABI offset.')
      const length = BigInt('0x' + hex.slice(offset, offset + 64))
      if (length > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('Dynamic value is too long.')
      const start = offset + 64,
        end = start + Number(length) * 2
      if (end > hex.length) throw new Error('Dynamic ABI value exceeds input length.')
      if (/[^0]/.test(hex.slice(end, Math.ceil(end / 64) * 64))) throw Error('Invalid dynamic padding.')
      const bytes = hex.slice(start, end)
      return type === 'string' ? hexAsText(bytes) : '0x' + bytes
    }
    throw new Error(
      'Unsupported ABI type: ' +
        type +
        '. Supported: uint256, int256, address, bool, bytes32, string, bytes.',
    )
  })
}
