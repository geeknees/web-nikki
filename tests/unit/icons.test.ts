// ABOUTME: Unit tests for the favicon files and web manifest served from public/.
// ABOUTME: Reads PNG and ICO headers so declared icon sizes always match the real images.

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { inflateSync } from 'node:zlib'

const publicDirectory = join(process.cwd(), 'public')
const PNG_SIGNATURE = '89504e470d0a1a0a'
const COLOR_TYPE_RGB = 2
const COLOR_TYPE_RGBA = 6

function readPublicFile(filename: string) {
  return readFileSync(join(publicDirectory, filename))
}

function readPng(filename: string) {
  const file = readPublicFile(filename)
  assert.equal(file.subarray(0, 8).toString('hex'), PNG_SIGNATURE, `${filename} must be a PNG`)

  const imageData: Buffer[] = []
  for (let offset = 8; offset < file.length; ) {
    const length = file.readUInt32BE(offset)
    const type = file.toString('latin1', offset + 4, offset + 8)
    if (type === 'IDAT') imageData.push(file.subarray(offset + 8, offset + 8 + length))
    offset += length + 12
  }

  return {
    width: file.readUInt32BE(16),
    height: file.readUInt32BE(20),
    bitDepth: file[24],
    colorType: file[25],
    // Every PNG filter predicts the first pixel from zeros, so its stored bytes are its real value.
    firstPixel: [...inflateSync(Buffer.concat(imageData)).subarray(1, 5)]
  }
}

for (const size of [48, 192, 512]) {
  const filename = `favicon-${size}x${size}.png`
  const png = readPng(filename)
  assert.deepEqual([png.width, png.height], [size, size], `${filename} has the wrong size`)
  assert.equal(png.bitDepth, 8, `${filename} must be 8-bit`)
  assert.equal(png.colorType, COLOR_TYPE_RGBA, `${filename} must have an alpha channel`)
  assert.equal(png.firstPixel[3], 0, `${filename} must be transparent outside the rounded corner`)
}

const appleTouchIcon = readPng('apple-touch-icon.png')
assert.deepEqual([appleTouchIcon.width, appleTouchIcon.height], [180, 180])
assert.equal(appleTouchIcon.bitDepth, 8)
assert.equal(appleTouchIcon.colorType, COLOR_TYPE_RGB, 'Apple touch icon must be opaque')
assert.deepEqual(
  appleTouchIcon.firstPixel.slice(0, 3),
  [0x2e, 0x40, 0x5b],
  'Apple touch icon must fill its corners with the brand color'
)

const ico = readPublicFile('favicon.ico')
const icoSizes = Array.from({ length: ico.readUInt16LE(4) }, (_, index) => {
  const entry = 6 + index * 16
  return [ico[entry], ico[entry + 1]]
}).sort(([a], [b]) => a - b)
assert.deepEqual(icoSizes, [
  [16, 16],
  [32, 32],
  [48, 48]
])

const faviconSvg = readPublicFile('favicon.svg').toString('utf8')
assert.match(faviconSvg, /viewBox="0 0 32 32"/)

const manifest = JSON.parse(readPublicFile('site.webmanifest').toString('utf8')) as {
  icons: Array<{ src: string; sizes: string; type: string }>
}
for (const icon of manifest.icons.filter(({ type }) => type === 'image/png')) {
  const png = readPng(icon.src.slice(1))
  assert.equal(icon.sizes, `${png.width}x${png.height}`, `${icon.src} declares the wrong size`)
}
assert.deepEqual(
  manifest.icons.map(({ src }) => src),
  ['/favicon-192x192.png', '/favicon-512x512.png', '/apple-touch-icon.png', '/favicon.svg']
)

console.log('unit: icon assertions passed')
