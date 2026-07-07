import { connectDatabase } from "#config/connectdb.js";
import { env } from "#config/env.js";
import { adminRouter } from "#modules/Admin/index.js";
import { authRouter } from "#modules/Auth/index.js";
import { forbiddenAreaRouter } from "#modules/ForbiddenAreas/index.js";
import { operatorRouter } from "#modules/Operator/index.js";
import { exportRouter } from "#modules/Export/index.js";
import { planRouter } from "#modules/Plans/index.js";
import { errorMiddleware } from "#shared/middleware/error.middleware.js";
import cookieParser from "cookie-parser";
import express from "express";

const app = express();

app.use(express.json());
app.use(cookieParser(env.COOKIE_SECRET));

app.use("/api/auth", authRouter);
app.use("/api/plans", exportRouter);
app.use("/api/plans", planRouter);
app.use("/api/forbidden-areas", forbiddenAreaRouter);
app.use("/api", adminRouter);
app.use("/api", operatorRouter);

app.use(errorMiddleware);

async function start(): Promise<void> {
  await connectDatabase();

  await new Promise<void>((resolve, reject) => {
    const server = app.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT}`);
      resolve();
    });
    server.on("error", reject);
  });
}

start().catch((err: NodeJS.ErrnoException) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Port ${env.PORT} is already in use`);
  } else {
    console.error(err.message);
  }
  process.exit(1);
});
