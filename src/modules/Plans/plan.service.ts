import { ForbiddenAreaRepository } from "#modules/ForbiddenAreas/forbidden-area.repository.js";
import { NavigationPlan } from "#modules/Plans/plan.model.js";
import { PlanRepository } from "#modules/Plans/plan.repository.js";
import {
  CreatePlanDto,
  ListPlansFilters,
  MIN_HOURS_BEFORE_NAVIGATION,
  NavigationPlanDto,
} from "#modules/Plans/plan.types.js";
import {
  isAtLeastHoursLater,
  routeIntersectsForbiddenArea,
  waypointsEqual,
} from "#modules/Plans/plan.utils.js";
import { UserService } from "#modules/Users/user.service.js";
import {
  BadRequestError,
  NotFoundError,
} from "#shared/errors/app.errors.js";

export class PlanService {
  constructor(
    private readonly planRepo: PlanRepository,
    private readonly forbiddenAreaRepo: ForbiddenAreaRepository,
    private readonly userService: UserService,
  ) {}

  async createPlan(
    userId: string,
    dto: CreatePlanDto,
  ): Promise<NavigationPlanDto> {
    this.validateBusinessRules(dto);

    const forbiddenAreas = await this.forbiddenAreaRepo.findAll();
    for (const area of forbiddenAreas) {
      if (
        routeIntersectsForbiddenArea(dto.route, {
          topLeftLatitude:      area.topLeftLatitude,
          topLeftLongitude:     area.topLeftLongitude,
          bottomRightLatitude:  area.bottomRightLatitude,
          bottomRightLongitude: area.bottomRightLongitude,
        })
      ) {
        throw new BadRequestError(
          "Navigation route intersects a forbidden area",
        );
      }
    }

    await this.userService.deductPlanCost(userId);

    const plan = await this.planRepo.create(userId, dto);
    return toPlanDto(plan);
  }

  async listOwnPlans(
    userId: string,
    filters: ListPlansFilters = {},
  ): Promise<NavigationPlanDto[]> {
    const plans = await this.planRepo.findAllByUser(userId, filters);
    return plans.map(toPlanDto);
  }

  async cancelPlan(id: string, userId: string): Promise<NavigationPlanDto> {
    const plan = await this.planRepo.cancel(id, userId);
    if (!plan) {
      const existing = await this.planRepo.findByIdForUser(id, userId);
      if (!existing) throw new NotFoundError("Navigation plan not found");
      throw new BadRequestError("Only pending plans can be cancelled");
    }
    return toPlanDto(plan);
  }

  private validateBusinessRules(dto: CreatePlanDto): void {
    const now = new Date();

    if (dto.startDateTime <= now) {
      throw new BadRequestError(
        "Navigation start date must be after request creation",
      );
    }

    if (
      !isAtLeastHoursLater(
        dto.startDateTime,
        now,
        MIN_HOURS_BEFORE_NAVIGATION,
      )
    ) {
      throw new BadRequestError(
        `Navigation must start at least ${MIN_HOURS_BEFORE_NAVIGATION} hours after the request`,
      );
    }

    const first = dto.route[0];
    const last = dto.route[dto.route.length - 1];
    if (!waypointsEqual(first, last)) {
      throw new BadRequestError(
        "First waypoint must equal the last waypoint",
      );
    }
  }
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
