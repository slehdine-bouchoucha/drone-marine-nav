import { Waypoint, ForbiddenAreaBounds } from "#modules/ForbiddenAreas/forbidden-area.types.js";

function normalizeRect(area: ForbiddenAreaBounds) {
  const minLat = Math.min(area.topLeftLatitude, area.bottomRightLatitude);
  const maxLat = Math.max(area.topLeftLatitude, area.bottomRightLatitude);
  const minLng = Math.min(area.topLeftLongitude, area.bottomRightLongitude);
  const maxLng = Math.max(area.topLeftLongitude, area.bottomRightLongitude);

  return { minLat, maxLat, minLng, maxLng };
}

function pointInsideRect(
  point: Waypoint,
  rect: ReturnType<typeof normalizeRect>,
): boolean {
  return (
    point.latitude >= rect.minLat &&
    point.latitude <= rect.maxLat &&
    point.longitude >= rect.minLng &&
    point.longitude <= rect.maxLng
  );
}

function segmentsIntersect(
  a1: Waypoint,
  a2: Waypoint,
  b1: Waypoint,
  b2: Waypoint,
): boolean {
  const cross = (p: Waypoint, q: Waypoint, r: Waypoint) =>
    (q.longitude - p.longitude) * (r.latitude - p.latitude) -
    (q.latitude - p.latitude) * (r.longitude - p.longitude);

  const onSegment = (p: Waypoint, q: Waypoint, r: Waypoint) =>
    Math.min(p.latitude, r.latitude) <= q.latitude &&
    q.latitude <= Math.max(p.latitude, r.latitude) &&
    Math.min(p.longitude, r.longitude) <= q.longitude &&
    q.longitude <= Math.max(p.longitude, r.longitude);

  const d1 = cross(a1, a2, b1);
  const d2 = cross(a1, a2, b2);
  const d3 = cross(b1, b2, a1);
  const d4 = cross(b1, b2, a2);

  if (
    ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) &&
    ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))
  ) {
    return true;
  }

  if (d1 === 0 && onSegment(a1, b1, a2)) return true;
  if (d2 === 0 && onSegment(a1, b2, a2)) return true;
  if (d3 === 0 && onSegment(b1, a1, b2)) return true;
  if (d4 === 0 && onSegment(b1, a2, b2)) return true;

  return false;
}

function segmentIntersectsRect(
  start: Waypoint,
  end: Waypoint,
  rect: ReturnType<typeof normalizeRect>,
): boolean {
  if (pointInsideRect(start, rect) || pointInsideRect(end, rect)) {
    return true;
  }

  const topLeft: Waypoint = {
    latitude:  rect.maxLat,
    longitude: rect.minLng,
  };
  const topRight: Waypoint = {
    latitude:  rect.maxLat,
    longitude: rect.maxLng,
  };
  const bottomLeft: Waypoint = {
    latitude:  rect.minLat,
    longitude: rect.minLng,
  };
  const bottomRight: Waypoint = {
    latitude:  rect.minLat,
    longitude: rect.maxLng,
  };

  const edges: [Waypoint, Waypoint][] = [
    [topLeft, topRight],
    [topRight, bottomRight],
    [bottomRight, bottomLeft],
    [bottomLeft, topLeft],
  ];

  return edges.some(([edgeStart, edgeEnd]) =>
    segmentsIntersect(start, end, edgeStart, edgeEnd),
  );
}

export function routeIntersectsForbiddenArea(
  route: Waypoint[],
  area: ForbiddenAreaBounds,
): boolean {
  const rect = normalizeRect(area);

  for (let i = 0; i < route.length - 1; i++) {
    if (segmentIntersectsRect(route[i], route[i + 1], rect)) {
      return true;
    }
  }

  return false;
}

export function waypointsEqual(a: Waypoint, b: Waypoint): boolean {
  return a.latitude === b.latitude && a.longitude === b.longitude;
}

export function isAtLeastHoursLater(
  target: Date,
  from: Date,
  hours: number,
): boolean {
  const minMs = hours * 60 * 60 * 1000;
  return target.getTime() - from.getTime() >= minMs;
}
