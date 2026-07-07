import { Op, WhereOptions } from "sequelize";
import { NavigationPlan } from "#modules/Plans/plan.model.js";
import {
  CreatePlanDto,
  ListPlansFilters,
  PlanStatus,
} from "#modules/Plans/plan.types.js";

export class PlanRepository {
  async create(userId: string, dto: CreatePlanDto): Promise<NavigationPlan> {
    return NavigationPlan.create({
      userId,
      boatIdentifier: dto.boatIdentifier,
      startDateTime:  dto.startDateTime,
      endDateTime:    dto.endDateTime,
      route:          dto.route,
      status:         PlanStatus.PENDING,
    });
  }

  async findById(id: string): Promise<NavigationPlan | null> {
    return NavigationPlan.findByPk(id);
  }

  async findByIdForUser(
    id: string,
    userId: string,
  ): Promise<NavigationPlan | null> {
    return NavigationPlan.findOne({ where: { id, userId } });
  }

  async findAllByUser(
    userId: string,
    filters: ListPlansFilters = {},
  ): Promise<NavigationPlan[]> {
    const where: WhereOptions = { userId };

    if (filters.state) {
      where.status = filters.state;
    }

    if (filters.dateFrom || filters.dateTo) {
      where.startDateTime = {
        ...(filters.dateFrom ? { [Op.gte]: filters.dateFrom } : {}),
        ...(filters.dateTo ? { [Op.lte]: filters.dateTo } : {}),
      };
    }

    return NavigationPlan.findAll({
      where,
      order: [["createdAt", "DESC"]],
    });
  }

  async cancel(id: string, userId: string): Promise<NavigationPlan | null> {
    const plan = await this.findByIdForUser(id, userId);
    if (!plan || plan.status !== PlanStatus.PENDING) return null;

    plan.status = PlanStatus.CANCELLED;
    await plan.save();
    return plan;
  }
}

export const planRepository = new PlanRepository();
