import { NextResponse } from "next/server";
import logger from "./logger";

export type ApiHandler = (req: Request, ...args: any[]) => Promise<NextResponse>;

export function withErrorHandler(handler: ApiHandler) {
  return async (req: Request, ...args: any[]) => {
    const url = new URL(req.url);
    const path = url.pathname;
    const method = req.method;
    const start = performance.now();

    logger.info({ msg: "→ API request", method, path });

    try {
      const response = await handler(req, ...args);
      const duration = Math.round(performance.now() - start);
      logger.info({ msg: "← API response", method, path, status: response.status, duration: `${duration}ms` });
      return response;
    } catch (error: any) {
      const duration = Math.round(performance.now() - start);

      logger.error({
        msg: "API Error",
        method,
        path,
        duration: `${duration}ms`,
        error: error.message || error,
        stack: error.stack,
      });

      return NextResponse.json(
        { error: "Internal server error" },
        { status: 500 }
      );
    }
  };
}
