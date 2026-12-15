import { crc32, deflateSync } from 'node:zlib'

/**
 * Test images for the letterhead (RS-76 part b): a real grey PNG of any
 * size (Typst decodes it), and a JPEG header that carries only a size.
 */

/** One PNG chunk: length, type, data and CRC. */
export function pngChunk(type: string, data: Buffer) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data])
  const sum = Buffer.alloc(4)
  sum.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, sum])
}

/** A valid 8-bit greyscale PNG, all one shade. */
export function pngImage(width: number, height: number, shade = 0xcc) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = 8 // bit depth
  header[9] = 0 // greyscale
  const row = Buffer.alloc(width + 1, shade)
  row[0] = 0 // no filter
  const raw = Buffer.concat(Array.from({ length: height }, () => row))
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', header),
    pngChunk('IDAT', deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0)),
  ])
}

/** The PNG with chunks put right after its IHDR (signature 8 bytes, IHDR 25). */
export function withPngChunks(png: Buffer, chunks: [type: string, data: string][]) {
  return Buffer.concat([
    png.subarray(0, 33),
    ...chunks.map(([type, data]) => pngChunk(type, Buffer.from(data, 'latin1'))),
    png.subarray(33),
  ])
}

/** One JPEG segment with a length: marker, length and payload. */
export function jpegSegment(marker: number, payload: Buffer | string) {
  const data = Buffer.isBuffer(payload) ? payload : Buffer.from(payload, 'latin1')
  const head = Buffer.from([0xff, marker, 0, 0])
  head.writeUInt16BE(data.length + 2, 2)
  return Buffer.concat([head, data])
}

/** The start of a JPEG: SOI, an APP0 segment and a baseline frame header with the size. */
export function jpegHeader(width: number, height: number) {
  const app0 = Buffer.from([
    0xff,
    0xe0,
    0x00,
    0x10,
    ...Buffer.from('JFIF\0'),
    1,
    1,
    0,
    0,
    1,
    0,
    1,
    0,
    0,
  ])
  const frame = Buffer.alloc(19)
  frame.writeUInt16BE(0xffc0, 0)
  frame.writeUInt16BE(17, 2)
  frame[4] = 8
  frame.writeUInt16BE(height, 5)
  frame.writeUInt16BE(width, 7)
  frame[9] = 3
  return Buffer.concat([Buffer.from([0xff, 0xd8]), app0, frame, Buffer.from([0xff, 0xd9])])
}
