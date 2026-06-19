import type { Activity } from '../types/activity'

export function activityToGpx(activity: Activity): string {
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<gpx version="1.1" creator="Omni Hub"',
    '  xmlns="http://www.topografix.com/GPX/1/1"',
    '  xmlns:gpxtpx="http://www.garmin.com/xmlschemas/TrackPointExtension/v1">',
    '  <metadata>',
    `    <name>${escapeXml(activity.name)}</name>`,
    `    <time>${activity.metadata.startTime ? new Date(activity.metadata.startTime).toISOString() : new Date().toISOString()}</time>`,
    '  </metadata>',
  ]

  for (const track of activity.tracks) {
    lines.push('  <trk>')
    lines.push(`    <name>${escapeXml(track.name)}</name>`)

    for (const segment of track.segments) {
      lines.push('    <trkseg>')

      for (const point of segment.points) {
        lines.push(
          `      <trkpt lat="${point.lat ?? 0}" lon="${point.lon ?? 0}">`
        )

        if (point.ele !== undefined) {
          lines.push(`        <ele>${point.ele.toFixed(1)}</ele>`)
        }

        if (point.timestamp > 0) {
          lines.push(
            `        <time>${new Date(point.timestamp).toISOString()}</time>`
          )
        }

        const hasExtensions =
          point.heartRate !== undefined ||
          point.cadence !== undefined ||
          point.power !== undefined ||
          point.temperature !== undefined

        if (hasExtensions) {
          lines.push('        <extensions>')
          lines.push('          <gpxtpx:TrackPointExtension>')
          if (point.heartRate !== undefined) {
            lines.push(`            <gpxtpx:hr>${point.heartRate}</gpxtpx:hr>`)
          }
          if (point.cadence !== undefined) {
            lines.push(`            <gpxtpx:cad>${point.cadence}</gpxtpx:cad>`)
          }
          if (point.temperature !== undefined) {
            lines.push(
              `            <gpxtpx:atemp>${point.temperature}</gpxtpx:atemp>`
            )
          }
          lines.push('          </gpxtpx:TrackPointExtension>')
          if (point.power !== undefined) {
            lines.push(`          <power>${point.power}</power>`)
          }
          lines.push('        </extensions>')
        }

        lines.push('      </trkpt>')
      }

      lines.push('    </trkseg>')
    }

    lines.push('  </trk>')
  }

  lines.push('</gpx>')
  return lines.join('\n')
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}
