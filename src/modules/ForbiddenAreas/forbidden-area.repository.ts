import { ForbiddenArea } from "#modules/ForbiddenAreas/forbidden-area.model.js";
import { ForbiddenAreaDto } from "#modules/ForbiddenAreas/forbidden-area.types.js";

export class ForbiddenAreaRepository {
  async findAll(): Promise<ForbiddenArea[]> {
    return ForbiddenArea.findAll();
  }

  async findById(id: string): Promise<ForbiddenArea | null> {
    return ForbiddenArea.findByPk(id);
  }

  async create(data: Omit<ForbiddenAreaDto, "id">): Promise<ForbiddenArea> {
    return ForbiddenArea.create(data);
  }

  async update(
    id: string,
    data: Partial<Omit<ForbiddenAreaDto, "id">>,
  ): Promise<ForbiddenArea | null> {
    const area = await this.findById(id);
    if (!area) return null;
    await area.update(data);
    return area;
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await ForbiddenArea.destroy({ where: { id } });
    return deleted > 0;
  }
}

export const forbiddenAreaRepository = new ForbiddenAreaRepository();
