import { regexMatches } from './core.mjs'
self.onmessage = ({ data: { source, pattern, flags } }) => {
  try {
    self.postMessage({ value: JSON.stringify(regexMatches(source, pattern, flags), null, 2) })
  } catch (error) {
    self.postMessage({ error: error.message })
  }
}
