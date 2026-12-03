import { NestFactory } from "@nestjs/core"
import { API_PREFIX, AppModule } from "./app.module.js"

// The web app's dev server takes 3000, so the API listens on the next port.
const DEFAULT_PORT = 3001

const app = await NestFactory.create(AppModule)
app.setGlobalPrefix(API_PREFIX)
await app.listen(process.env.PORT ?? DEFAULT_PORT)
