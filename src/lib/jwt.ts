import jwt, { SignOptions } from "jsonwebtoken";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;

if (!ACCESS_SECRET) {
  throw new Error("JWT_ACCESS_SECRET is missing in .env");
}

if (!REFRESH_SECRET) {
  throw new Error("JWT_REFRESH_SECRET is missing in .env");
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
}

/**
 * إنشاء Access Token
 * صالح لمدة 15 دقيقة
 */
export function generateAccessToken(payload: JwtPayload): string {
  return jwt.sign(payload, ACCESS_SECRET, {
    expiresIn: "15m",
  } as SignOptions);
}

/**
 * إنشاء Refresh Token
 * صالح لمدة 30 يومًا
 */
export function generateRefreshToken(payload: JwtPayload): string {
  return jwt.sign(payload, REFRESH_SECRET, {
    expiresIn: "30d",
  } as SignOptions);
}

/**
 * التحقق من Access Token
 */
export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, ACCESS_SECRET) as JwtPayload;
}

/**
 * التحقق من Refresh Token
 */
export function verifyRefreshToken(token: string): JwtPayload {
  return jwt.verify(token, REFRESH_SECRET) as JwtPayload;
}
