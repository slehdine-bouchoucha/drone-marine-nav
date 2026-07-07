import { User } from "#modules/Users/index.js";
import { sequelize } from "./database.js";

export async function connectDatabase(): Promise<void> {
  void User;
  await import("#modules/ForbiddenAreas/forbidden-area.model.js");
  await import("#modules/Plans/plan.model.js");

  await sequelize.authenticate();
  await sequelize.sync();

  console.log("Database connected");
}

export async function closeDatabase(): Promise<void> {
  await sequelize.close();
}
