import { NextResponse } from "next/server";
import logger from "./logger";

export type ApiHandler = (req: Request, ...args: any[]) => Promise<NextResponse>;

export function withErrorHandler(handler: ApiHandler) {
  return async (req: Request, ...args: any[]) => {
    try {
      return await handler(req, ...args);
    } catch (error: any) {
      const url = new URL(req.url);
      const path = url.pathname;
      const method = req.method;

      logger.error({
        msg: "API Error",
        method,
        path,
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
