import { sequelize } from "#config/database.js";
import { seedDatabase } from "#config/seed/database.seed.js";
import "#modules/Users/user.model.js";
import "#modules/ForbiddenAreas/forbidden-area.model.js";
import "#modules/Plans/plan.model.js";

async function run() {
  try {
    if (process.env.SEED_ON_START === "false") {
      console.log("Seed skipped");
      process.exit(0);
    }

    const force =
      process.argv.includes("--force") || process.env.FORCE_SEED === "true";

    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    await seedDatabase({ force });
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

run();
