import app from "./app";
import { env } from "./config/env";
import { prisma } from "./db";
import { redis } from "./core/redis";
import { logger } from "./core/logger";

let server: any;

async function bootstrap() {
  try {
    // 1. Test Postgres Database Connection
    console.log("STEP 1");
    await prisma.$connect();
    console.log("STEP 2");

    // 2. Test Redis connection
    console.log("STEP 3");
    const redisStatus = await redis.ping();
    console.log(`Redis connected successfully. Status: ${redisStatus}`);

    // 3. Start Server Listening
    server = app.listen(env.PORT, () => {
      logger.info({
        message: "Server started successfully",
        port: env.PORT,
        env: env.NODE_ENV,
      });
    });

    // 4. Graceful Shutdown handlers
    const shutdown = async (signal: string) => {
      logger.info(`Received ${signal}. Starting graceful shutdown...`);

      if (server) {
        server.close(() => {
          logger.info("Express server closed.");
        });
      }

      try {
        await prisma.$disconnect();
        logger.info("PostgreSQL connection closed.");
      } catch (err) {
        logger.error({ err }, "Error closing PostgreSQL connection");
      }

      try {
        await redis.quit();
        logger.info("Redis connection closed.");
      } catch (err) {
        logger.error({ err }, "Error closing Redis connection");
      }

      logger.info("Shutdown complete. Exiting process.");
      process.exit(0);
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (error: any) {
    logger.fatal({ err: error }, "Failed to bootstrap server application");
    process.exit(1);
  }
}

bootstrap();
