import type { Activity } from '../../types/activity'

export function createTestActivity(overrides?: Partial<Activity>): Activity {
  return {
    id: 'act-1',
    name: 'Morning Run',
    sourceFormat: 'gpx',
    metadata: {
      startTime: 1000,
      endTime: 3000,
      sport: 'running',
      totalDistance: 1200,
    },
    tracks: [
      {
        id: 'trk-0',
        name: 'Track 1',
        segments: [
          {
            id: 'seg-0',
            points: [
              {
                timestamp: 1000,
                lat: 25.0,
                lon: 121.5,
                ele: 10,
                heartRate: 140,
                power: 180,
                cadence: 80,
                speed: 3,
                temperature: 22,
                distance: 0,
                formPower: 40,
              },
              {
                timestamp: 2000,
                lat: 25.001,
                lon: 121.501,
                ele: 12,
                heartRate: 150,
                power: 200,
                cadence: 85,
                speed: 3.2,
                temperature: 23,
                distance: 500,
                formPower: 42,
              },
              {
                timestamp: 3000,
                lat: 25.002,
                lon: 121.502,
                ele: 14,
                heartRate: 155,
                power: 210,
                cadence: 88,
                speed: 3.4,
                temperature: 24,
                distance: 1200,
                formPower: 45,
              },
            ],
          },
        ],
      },
    ],
    ...overrides,
  }
}
