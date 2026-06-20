import { cookies } from "next/headers";
import { verifyToken, JwtPayload } from "./jwt";
import logger from "./logger";

export async function getSession(): Promise<JwtPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
    return null;
  }

  const payload = verifyToken(token);

  if (payload) {
    logger.debug({ msg: "Session verified", userId: payload.userId, role: payload.role });
  } else {
    logger.warn({ msg: "Invalid session token" });
  }

  return payload;
}

export async function requireAuth(roles?: string[]) {
  const session = await getSession();

  if (!session) {
    logger.warn({ msg: "Unauthorized access attempt" });
    throw new Error("Unauthorized");
  }

  if (roles) {
    const effectiveRoles = roles.includes("ADMIN") ? [...roles, "SUPER_ADMIN"] : roles;
    if (!effectiveRoles.includes(session.role)) {
      logger.warn({ msg: "Forbidden access attempt", userId: session.userId, role: session.role, requiredRoles: roles });
      throw new Error("Forbidden");
    }
  }

  return session;
}
