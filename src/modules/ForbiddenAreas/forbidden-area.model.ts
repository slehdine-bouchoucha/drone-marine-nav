import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "#config/database.js";

interface ForbiddenAreaAttributes {
  id:                    string;
  topLeftLatitude:       number;
  topLeftLongitude:      number;
  bottomRightLatitude:   number;
  bottomRightLongitude:  number;
  createdAt?:            Date;
  updatedAt?:            Date;
}

interface ForbiddenAreaCreationAttributes
  extends Optional<ForbiddenAreaAttributes, "id" | "createdAt" | "updatedAt"> {}

export class ForbiddenArea
  extends Model<ForbiddenAreaAttributes, ForbiddenAreaCreationAttributes>
  implements ForbiddenAreaAttributes
{
  declare id:                   string;
  declare topLeftLatitude:      number;
  declare topLeftLongitude:     number;
  declare bottomRightLatitude:  number;
  declare bottomRightLongitude: number;
  declare createdAt:            Date;
  declare updatedAt:            Date;
}

ForbiddenArea.init(
  {
    id: {
      type:         DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey:   true,
    },
    topLeftLatitude: {
      type:      DataTypes.FLOAT,
      allowNull: false,
    },
    topLeftLongitude: {
      type:      DataTypes.FLOAT,
      allowNull: false,
    },
    bottomRightLatitude: {
      type:      DataTypes.FLOAT,
      allowNull: false,
    },
    bottomRightLongitude: {
      type:      DataTypes.FLOAT,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: "forbidden_areas",
    modelName: "ForbiddenArea",
    timestamps: true,
  },
);
