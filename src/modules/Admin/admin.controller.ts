import { Request, Response, NextFunction } from "express";
import { AdminService } from "#modules/Admin/admin.service.js";
import {
  RechargeUserInput,
  SearchUserInput,
} from "#modules/Admin/admin.validators.js";
import { getValidated } from "#shared/middleware/validate.middleware.js";

export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  rechargeUser = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const dto = getValidated<RechargeUserInput>(req, "body");
      const user = await this.adminService.rechargeUser(dto);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  };

  searchUserByEmail = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { email } = getValidated<SearchUserInput>(req, "query");
      const user = await this.adminService.searchUserByEmail(email);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  };
}
