export interface Waypoint {
  latitude:  number;
  longitude: number;
}

export interface ForbiddenAreaBounds {
  topLeftLatitude:      number;
  topLeftLongitude:     number;
  bottomRightLatitude:  number;
  bottomRightLongitude: number;
}

export interface ForbiddenAreaDto {
  id:                   string;
  topLeftLatitude:      number;
  topLeftLongitude:     number;
  bottomRightLatitude:  number;
  bottomRightLongitude: number;
}
