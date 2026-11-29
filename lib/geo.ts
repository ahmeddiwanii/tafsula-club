/** Earth-distance helpers for event check-in geofencing. */

const EARTH_RADIUS_M = 6_371_000

export function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(a)))
}

export type LatLng = { lat: number; lng: number }

/** Centroid + radius covering the seed points, with a minimum buffer. */
export function geofenceFromPoints(
  points: LatLng[],
  { minRadiusM = 80, paddingM = 40 }: { minRadiusM?: number; paddingM?: number } = {},
): { lat: number; lng: number; radiusM: number } {
  const lat = points.reduce((s, p) => s + p.lat, 0) / points.length
  const lng = points.reduce((s, p) => s + p.lng, 0) / points.length
  const maxDist = Math.max(...points.map((p) => haversineMeters(lat, lng, p.lat, p.lng)), 0)
  return {
    lat,
    lng,
    radiusM: Math.max(minRadiusM, maxDist + paddingM),
  }
}

export function isValidLatLng(lat: unknown, lng: unknown): boolean {
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  )
}
