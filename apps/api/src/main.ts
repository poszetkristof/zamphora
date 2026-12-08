import { configure } from "@codegenie/serverless-express"
import { NestFactory } from "@nestjs/core"
import type { NestExpressApplication } from "@nestjs/platform-express"
import { API_PREFIX, AppModule } from "./app.module.js"

// Nest starts once per Lambda instance, during its init phase, and every request reuses it.
const app = await NestFactory.create<NestExpressApplication>(AppModule)
app.setGlobalPrefix(API_PREFIX)
await app.init()

/**
 * A wrapper: Lambda passes an event object, but Express needs an HTTP request and response.
 * It builds the request from the event and turns the answer back into the object Lambda wants.
 */
export const handler = configure({ app: app.getHttpAdapter().getInstance() })
