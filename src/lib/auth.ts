import { cookies } from "next/headers";
import { verifyToken, JwtPayload } from "./jwt";

export async function getSession(): Promise<JwtPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!token) return null;

  return verifyToken(token);
}

export async function requireAuth(roles?: string[]) {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  if (roles) {
    // Treat SUPER_ADMIN as ADMIN for all checks
    const effectiveRoles = roles.includes("ADMIN") ? [...roles, "SUPER_ADMIN"] : roles;
    if (!effectiveRoles.includes(session.role)) {
      throw new Error("Forbidden");
    }
  }

  return session;
}
