import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "#config/database.js";
import { PlanStatus, Waypoint } from "#modules/Plans/plan.types.js";
import { User } from "#modules/Users/user.model.js";

interface NavigationPlanAttributes {
  id:               string;
  userId:           string;
  boatIdentifier:   string;
  startDateTime:    Date;
  endDateTime:      Date;
  status:           PlanStatus;
  route:            Waypoint[];
  rejectionReason:  string | null;
  createdAt?:       Date;
  updatedAt?:       Date;
}

interface NavigationPlanCreationAttributes
  extends Optional<
    NavigationPlanAttributes,
    "id" | "status" | "rejectionReason" | "createdAt" | "updatedAt"
  > {}

export class NavigationPlan
  extends Model<NavigationPlanAttributes, NavigationPlanCreationAttributes>
  implements NavigationPlanAttributes
{
  declare id:              string;
  declare userId:          string;
  declare boatIdentifier:  string;
  declare startDateTime:   Date;
  declare endDateTime:     Date;
  declare status:          PlanStatus;
  declare route:           Waypoint[];
  declare rejectionReason: string | null;
  declare createdAt:       Date;
  declare updatedAt:       Date;
}

NavigationPlan.init(
  {
    id: {
      type:         DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey:   true,
    },
    userId: {
      type:      DataTypes.UUID,
      allowNull: false,
      references: { model: "users", key: "id" },
    },
    boatIdentifier: {
      type:      DataTypes.STRING(9),
      allowNull: false,
    },
    startDateTime: {
      type:      DataTypes.DATE,
      allowNull: false,
    },
    endDateTime: {
      type:      DataTypes.DATE,
      allowNull: false,
    },
    status: {
      type:         DataTypes.ENUM(...Object.values(PlanStatus)),
      allowNull:    false,
      defaultValue: PlanStatus.PENDING,
    },
    route: {
      type:      DataTypes.JSONB,
      allowNull: false,
    },
    rejectionReason: {
      type:      DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: "navigation_plans",
    modelName: "NavigationPlan",
    timestamps: true,
  },
);

NavigationPlan.belongsTo(User, { foreignKey: "userId", as: "user" });
User.hasMany(NavigationPlan, { foreignKey: "userId", as: "navigationPlans" });
