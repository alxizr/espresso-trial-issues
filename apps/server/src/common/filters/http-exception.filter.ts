import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common"
import { Request, Response } from "express"

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name)

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request>()

    let status = HttpStatus.INTERNAL_SERVER_ERROR
    let message = "Internal server error"
    let errors: string[] | undefined

    if (exception instanceof HttpException) {
      status = exception.getStatus()
      const res = exception.getResponse()
      if (typeof res === "string") {
        message = res
      } else if (typeof res === "object" && res !== null) {
        const body = res as Record<string, unknown>
        message = (body.message as string) ?? message
        const raw = body.message
        if (Array.isArray(raw)) {
          errors = raw.map(String)
          message = "Validation failed"
        }
      }
    } else if (exception instanceof Error) {
      message = process.env.NODE_ENV === "production" ? message : exception.message
      this.logger.error(exception.stack)
    } else {
      this.logger.error("Unknown exception", exception)
    }

    response.status(status).json({
      statusCode: status,
      message,
      errors,
      timestamp: new Date().toISOString(),
      path: request.url,
    })
  }
}
