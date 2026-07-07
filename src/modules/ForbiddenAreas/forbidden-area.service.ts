import { ForbiddenArea } from "#modules/ForbiddenAreas/forbidden-area.model.js";
import { ForbiddenAreaRepository } from "#modules/ForbiddenAreas/forbidden-area.repository.js";
import { ForbiddenAreaDto } from "#modules/ForbiddenAreas/forbidden-area.types.js";

export class ForbiddenAreaService {
  constructor(private readonly repo: ForbiddenAreaRepository) {}

  async listAll(): Promise<ForbiddenAreaDto[]> {
    const areas = await this.repo.findAll();
    return areas.map(toDto);
  }
}

function toDto(area: ForbiddenArea): ForbiddenAreaDto {
  return {
    id:                   area.id,
    topLeftLatitude:      area.topLeftLatitude,
    topLeftLongitude:     area.topLeftLongitude,
    bottomRightLatitude:  area.bottomRightLatitude,
    bottomRightLongitude: area.bottomRightLongitude,
  };
}
