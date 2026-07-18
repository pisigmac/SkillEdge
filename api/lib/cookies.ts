import { env } from "./env";

export function getSessionCookieOptions(headers: Headers) {
  return {
    path: "/",
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax" as const,
  };
}
