import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "#config/database.js";

export enum UserRole {
  USER     = "user",
  OPERATOR = "operator",
  ADMIN    = "admin",
}

interface UserAttributes {
  id:           string;
  email:        string;
  passwordHash: string;
  role:         UserRole;
  tokens:       number;
  createdAt?:   Date;
  updatedAt?:   Date;
}

interface UserCreationAttributes
  extends Optional<UserAttributes, "id" | "createdAt" | "updatedAt"> {}

export class User
  extends Model<UserAttributes, UserCreationAttributes>
  implements UserAttributes
{
  declare id:           string;
  declare email:        string;
  declare passwordHash: string;
  declare role:         UserRole;
  declare tokens:       number;
  declare createdAt:    Date;
  declare updatedAt:    Date;
}

User.init(
  {
    id: {
      type:         DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey:   true,
    },
    email: {
      type:      DataTypes.STRING,
      allowNull: false,
      unique:    true,
      validate:  { isEmail: true },
    },
    passwordHash: {
      type:      DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type:         DataTypes.ENUM(...Object.values(UserRole)),
      allowNull:    false,
      defaultValue: UserRole.USER,
    },
    tokens: {
      type:         DataTypes.FLOAT,
      allowNull:    false,
      defaultValue: 0,
      validate:     { min: 0 },
    },
  },
  {
    sequelize,
    tableName:  "users",
    modelName:  "User",
    timestamps: true,
  }
);