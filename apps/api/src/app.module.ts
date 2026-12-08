import { Module } from "@nestjs/common"
import { HealthController } from "./modules/health/presentation/health.controller.js"

/** CloudFront sends /api/* to this app, so every route starts with it. */
export const API_PREFIX = "api"

@Module({
  controllers: [HealthController],
})
export class AppModule {}
