import { ForbiddenAreaDto } from "#modules/ForbiddenAreas/forbidden-area.types.js";
import { NavigationPlanDto } from "#modules/Plans/plan.types.js";
import { PlanStatus } from "#modules/Plans/plan.types.js";

export interface CreateForbiddenAreaDto {
  topLeftLatitude:      number;
  topLeftLongitude:     number;
  bottomRightLatitude:  number;
  bottomRightLongitude: number;
}

export interface UpdateForbiddenAreaDto {
  topLeftLatitude?:      number;
  topLeftLongitude?:     number;
  bottomRightLatitude?:  number;
  bottomRightLongitude?: number;
}

export interface ListRequestsFilters {
  status?: PlanStatus;
}

export interface ApproveRequestDto {
  status: PlanStatus.ACCEPTED;
}

export interface RejectRequestDto {
  status:       PlanStatus.REJECTED;
  rejectionReason: string;
}

export type ReviewRequestDto = ApproveRequestDto | RejectRequestDto;

export type { ForbiddenAreaDto, NavigationPlanDto };
