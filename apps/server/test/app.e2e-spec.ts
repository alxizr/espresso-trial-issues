import { ValidationPipe, type INestApplication } from "@nestjs/common"
import { Test, type TestingModule } from "@nestjs/testing"
import * as path from "path"
import * as dotenv from "dotenv"
import request = require("supertest")

import { AppModule } from "../src/app.module"

dotenv.config({ path: path.join(__dirname, "../.env") })

describe("API (e2e)", () => {
  let app: INestApplication

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile()

    app = moduleFixture.createNestApplication()
    app.setGlobalPrefix("api")
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    )
    await app.init()
  })

  afterAll(async () => {
    await app.close()
  })

  it("GET /api/health → 200", () => {
    return request(app.getHttpServer()).get("/api/health").expect(200)
  })
})
