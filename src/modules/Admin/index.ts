import { AdminController } from "#modules/Admin/admin.controller.js";
import { createAdminRouter } from "#modules/Admin/admin.router.js";
import { AdminService } from "#modules/Admin/admin.service.js";
import { UserRepository } from "#modules/Users/user.repository.js";
import { UserService } from "#modules/Users/user.service.js";

const userRepo        = new UserRepository();
const userService     = new UserService(userRepo);
const adminService    = new AdminService(userService, userRepo);
const adminController = new AdminController(adminService);

export const adminRouter = createAdminRouter(adminController);

export { AdminService } from "./admin.service.js";
export * from "./admin.types.js";
