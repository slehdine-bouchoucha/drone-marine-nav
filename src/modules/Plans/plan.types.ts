export enum PlanStatus {
  PENDING   = "pending",
  ACCEPTED  = "accepted",
  REJECTED  = "rejected",
  CANCELLED = "cancelled",
}

export interface Waypoint {
  latitude:  number;
  longitude: number;
}

export interface NavigationPlanDto {
  id:               string;
  userId:           string;
  boatIdentifier:   string;
  startDateTime:    Date;
  endDateTime:      Date;
  status:           PlanStatus;
  route:            Waypoint[];
  rejectionReason:  string | null;
  createdAt:        Date;
  updatedAt:        Date;
}

export interface CreatePlanDto {
  boatIdentifier: string;
  startDateTime:  Date;
  endDateTime:    Date;
  route:          Waypoint[];
}

export interface ListPlansFilters {
  state?:    PlanStatus;
  dateFrom?: Date;
  dateTo?:   Date;
}

export const PLAN_COST = 4.5;
export const MIN_HOURS_BEFORE_NAVIGATION = 24;
