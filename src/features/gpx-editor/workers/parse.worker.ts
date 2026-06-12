import { parseFit } from '../utils/fit-parser'
import { parseGpx } from '../utils/gpx-parser'

export type ParseWorkerMessage = { type: 'PARSE'; file: File }

export type ParseWorkerResponse =
  | { type: 'PROGRESS'; percent: number }
  | { type: 'COMPLETE'; activity: unknown }
  | { type: 'ERROR'; message: string }

function detectFormat(file: File, buffer: ArrayBuffer): 'gpx' | 'fit' {
  const ext = file.name.toLowerCase().split('.').pop()
  if (ext === 'fit') return 'fit'
  if (ext === 'gpx') return 'gpx'

  const header = new Uint8Array(buffer, 0, Math.min(14, buffer.byteLength))
  const hasFitSignature =
    header.length >= 12 &&
    header[8] === 0x2e && // '.'
    header[9] === 0x46 && // 'F'
    header[10] === 0x49 && // 'I'
    header[11] === 0x54 // 'T'

  return hasFitSignature ? 'fit' : 'gpx'
}

self.onmessage = async (event: MessageEvent<ParseWorkerMessage>) => {
  const { type } = event.data
  if (type !== 'PARSE') return

  const { file } = event.data

  try {
    self.postMessage({
      type: 'PROGRESS',
      percent: 10,
    } satisfies ParseWorkerResponse)

    const buffer = await file.arrayBuffer()
    self.postMessage({
      type: 'PROGRESS',
      percent: 40,
    } satisfies ParseWorkerResponse)

    const format = detectFormat(file, buffer)
    self.postMessage({
      type: 'PROGRESS',
      percent: 50,
    } satisfies ParseWorkerResponse)

    let activity
    if (format === 'fit') {
      activity = parseFit(buffer, file.name)
    } else {
      const text = new TextDecoder().decode(buffer)
      activity = parseGpx(text, file.name)
    }

    self.postMessage({
      type: 'PROGRESS',
      percent: 90,
    } satisfies ParseWorkerResponse)
    self.postMessage({
      type: 'COMPLETE',
      activity,
    } satisfies ParseWorkerResponse)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown parsing error'
    self.postMessage({ type: 'ERROR', message } satisfies ParseWorkerResponse)
  }
}
