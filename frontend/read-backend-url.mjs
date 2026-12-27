import { readFileSync } from 'node:fs'

const source = readFileSync(new URL('./src/config.ts', import.meta.url), 'utf8')
const match = source.match(/export const backendUrl = '([^']+)'/)
if (!match) {
  throw new Error('src/config.ts is missing backendUrl')
}

const value = match[1].trim().replace(/\/+$/, '')
if (/^https?:\/\//i.test(value)) {
  process.stdout.write(value)
} else if (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(value)) {
  process.stdout.write(`http://${value}`)
} else {
  process.stdout.write(`https://${value}`)
}
