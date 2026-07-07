import { ForbiddenArea } from "#modules/ForbiddenAreas/forbidden-area.model.js";
import { ForbiddenAreaRepository } from "#modules/ForbiddenAreas/forbidden-area.repository.js";
import { ForbiddenAreaDto } from "#modules/ForbiddenAreas/forbidden-area.types.js";
import { NavigationPlan } from "#modules/Plans/plan.model.js";
import { NavigationPlanDto, PlanStatus } from "#modules/Plans/plan.types.js";
import { RequestRepository } from "#modules/Operator/request.repository.js";
import {
  CreateForbiddenAreaDto,
  ListRequestsFilters,
  ReviewRequestDto,
  UpdateForbiddenAreaDto,
} from "#modules/Operator/operator.types.js";
import {
  BadRequestError,
  NotFoundError,
} from "#shared/errors/app.errors.js";

export class OperatorService {
  constructor(
    private readonly requestRepo: RequestRepository,
    private readonly forbiddenAreaRepo: ForbiddenAreaRepository,
  ) {}

  async createForbiddenArea(
    dto: CreateForbiddenAreaDto,
  ): Promise<ForbiddenAreaDto> {
    const area = await this.forbiddenAreaRepo.create(dto);
    return toForbiddenAreaDto(area);
  }

  async updateForbiddenArea(
    id: string,
    dto: UpdateForbiddenAreaDto,
  ): Promise<ForbiddenAreaDto> {
    const existing = await this.forbiddenAreaRepo.findById(id);
    if (!existing) throw new NotFoundError("Forbidden area not found");

    const merged = {
      topLeftLatitude:      dto.topLeftLatitude      ?? existing.topLeftLatitude,
      topLeftLongitude:     dto.topLeftLongitude     ?? existing.topLeftLongitude,
      bottomRightLatitude:  dto.bottomRightLatitude  ?? existing.bottomRightLatitude,
      bottomRightLongitude: dto.bottomRightLongitude ?? existing.bottomRightLongitude,
    };

    this.validateBounds(merged);

    const updated = await this.forbiddenAreaRepo.update(id, dto);
    if (!updated) throw new NotFoundError("Forbidden area not found");
    return toForbiddenAreaDto(updated);
  }

  async deleteForbiddenArea(id: string): Promise<void> {
    const deleted = await this.forbiddenAreaRepo.delete(id);
    if (!deleted) throw new NotFoundError("Forbidden area not found");
  }

  async listAllRequests(
    filters: ListRequestsFilters = {},
  ): Promise<NavigationPlanDto[]> {
    const plans = await this.requestRepo.findAll(filters);
    return plans.map(toPlanDto);
  }

  async reviewRequest(
    id: string,
    dto: ReviewRequestDto,
  ): Promise<NavigationPlanDto> {
    const plan = await this.requestRepo.reviewRequest(
      id,
      dto.status,
      dto.status === PlanStatus.REJECTED ? dto.rejectionReason : null,
    );

    if (!plan) {
      const existing = await this.requestRepo.findById(id);
      if (!existing) throw new NotFoundError("Request not found");
      throw new BadRequestError("Only pending requests can be approved or rejected");
    }

    return toPlanDto(plan);
  }

  private validateBounds(bounds: CreateForbiddenAreaDto): void {
    if (bounds.topLeftLatitude < bounds.bottomRightLatitude) {
      throw new BadRequestError(
        "Top-left latitude must be greater than or equal to bottom-right latitude",
      );
    }
    if (bounds.topLeftLongitude > bounds.bottomRightLongitude) {
      throw new BadRequestError(
        "Top-left longitude must be less than or equal to bottom-right longitude",
      );
    }
  }
}

function toForbiddenAreaDto(area: ForbiddenArea): ForbiddenAreaDto {
  return {
    id:                   area.id,
    topLeftLatitude:      area.topLeftLatitude,
    topLeftLongitude:     area.topLeftLongitude,
    bottomRightLatitude:  area.bottomRightLatitude,
    bottomRightLongitude: area.bottomRightLongitude,
  };
}

function toPlanDto(plan: NavigationPlan): NavigationPlanDto {
  return {
    id:              plan.id,
    userId:          plan.userId,
    boatIdentifier:  plan.boatIdentifier,
    startDateTime:   plan.startDateTime,
    endDateTime:     plan.endDateTime,
    status:          plan.status,
    route:           plan.route,
    rejectionReason: plan.rejectionReason,
    createdAt:       plan.createdAt,
    updatedAt:       plan.updatedAt,
  };
}
