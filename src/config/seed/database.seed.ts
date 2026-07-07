import bcrypt from "bcrypt";
import { ForbiddenArea } from "#modules/ForbiddenAreas/forbidden-area.model.js";
import { NavigationPlan } from "#modules/Plans/plan.model.js";
import { PlanStatus } from "#modules/Plans/plan.types.js";
import { User, UserRole } from "#modules/Users/user.model.js";

export const SEED_ACCOUNTS = [
  {
    email:    "admin@test.com",
    password: "Admin1234",
    role:     UserRole.ADMIN,
    tokens:   999,
  },
  {
    email:    "operator@test.com",
    password: "Operator1234",
    role:     UserRole.OPERATOR,
    tokens:   999,
  },
  {
    email:    "user@test.com",
    password: "User1234",
    role:     UserRole.USER,
    tokens:   50,
  },
  {
    email:    "user2@test.com",
    password: "User21234",
    role:     UserRole.USER,
    tokens:   10,
  },
  {
    email:    "broke@test.com",
    password: "Broke1234",
    role:     UserRole.USER,
    tokens:   0,
  },
] as const;

const forbiddenAreas = [
  {
    topLeftLatitude:      45.0,
    topLeftLongitude:     10.0,
    bottomRightLatitude:  44.0,
    bottomRightLongitude: 11.0,
  },
  {
    topLeftLatitude:      40.5,
    topLeftLongitude:     14.0,
    bottomRightLatitude:  39.5,
    bottomRightLongitude: 15.0,
  },
  {
    topLeftLatitude:      43.8,
    topLeftLongitude:     7.0,
    bottomRightLatitude:  43.2,
    bottomRightLongitude: 8.0,
  },
];

const safeRoute = [
  { latitude: 38.0, longitude: 12.0 },
  { latitude: 38.5, longitude: 12.5 },
  { latitude: 38.2, longitude: 13.0 },
  { latitude: 38.0, longitude: 12.0 },
];

function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

async function clearSeedData(): Promise<void> {
  await NavigationPlan.destroy({ where: {}, truncate: true, cascade: true });
  await ForbiddenArea.destroy({ where: {}, truncate: true, cascade: true });
  await User.destroy({ where: {}, truncate: true, cascade: true });
}

export interface SeedOptions {
  force?: boolean;
}

export async function seedDatabase(options: SeedOptions = {}): Promise<void> {
  try {
    const existing = await User.findOne({ where: { email: "admin@test.com" } });

    if (existing && !options.force) {
      console.log("Database already seeded, skipping");
      return;
    }

    if (options.force) {
      await clearSeedData();
    }

    const seededUsers = await Promise.all(
      SEED_ACCOUNTS.map(async (u) => ({
        email:        u.email,
        passwordHash: await bcrypt.hash(u.password, 12),
        role:         u.role,
        tokens:       u.tokens,
      })),
    );

    await User.bulkCreate(seededUsers);
    await ForbiddenArea.bulkCreate(forbiddenAreas);

    const mainUser = await User.findOne({ where: { email: "user@test.com" } });
    const secondUser = await User.findOne({ where: { email: "user2@test.com" } });

    if (mainUser) {
      await NavigationPlan.bulkCreate([
        {
          userId:          mainUser.id,
          boatIdentifier:  "BOAT00001",
          startDateTime:   daysFromNow(3),
          endDateTime:     daysFromNow(3.5),
          status:          PlanStatus.PENDING,
          route:           safeRoute,
          rejectionReason: null,
        },
        {
          userId:          mainUser.id,
          boatIdentifier:  "BOAT00002",
          startDateTime:   daysFromNow(7),
          endDateTime:     daysFromNow(7.5),
          status:          PlanStatus.ACCEPTED,
          route:           safeRoute,
          rejectionReason: null,
        },
        {
          userId:          mainUser.id,
          boatIdentifier:  "BOAT00003",
          startDateTime:   daysFromNow(10),
          endDateTime:     daysFromNow(10.5),
          status:          PlanStatus.REJECTED,
          route:           safeRoute,
          rejectionReason: "Route too close to restricted shipping lane",
        },
        {
          userId:          mainUser.id,
          boatIdentifier:  "BOAT00004",
          startDateTime:   daysFromNow(14),
          endDateTime:     daysFromNow(14.5),
          status:          PlanStatus.CANCELLED,
          route:           safeRoute,
          rejectionReason: null,
        },
      ]);
    }

    if (secondUser) {
      await NavigationPlan.bulkCreate([
        {
          userId:          secondUser.id,
          boatIdentifier:  "SAIL00001",
          startDateTime:   daysFromNow(5),
          endDateTime:     daysFromNow(5.5),
          status:          PlanStatus.PENDING,
          route:           safeRoute,
          rejectionReason: null,
        },
      ]);
    }

    console.log("Database seeded successfully");
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
}
