import { WhereOptions } from "sequelize";
import { ListRequestsFilters } from "#modules/Operator/operator.types.js";
import { NavigationPlan } from "#modules/Plans/plan.model.js";
import { PlanStatus } from "#modules/Plans/plan.types.js";

export class RequestRepository {
  async findAll(filters: ListRequestsFilters = {}): Promise<NavigationPlan[]> {
    const where: WhereOptions = {};

    if (filters.status) {
      where.status = filters.status;
    }

    return NavigationPlan.findAll({
      where,
      order: [["createdAt", "DESC"]],
    });
  }

  async findById(id: string): Promise<NavigationPlan | null> {
    return NavigationPlan.findByPk(id);
  }

  async reviewRequest(
    id: string,
    status: PlanStatus.ACCEPTED | PlanStatus.REJECTED,
    rejectionReason: string | null = null,
  ): Promise<NavigationPlan | null> {
    const plan = await this.findById(id);
    if (!plan || plan.status !== PlanStatus.PENDING) return null;

    plan.status = status;
    plan.rejectionReason = rejectionReason;
    await plan.save();
    return plan;
  }
}
