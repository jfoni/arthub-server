import crypto from "crypto";
import type { Request, Response, NextFunction } from "express";
import type { AppRole } from "../models/User";


export const AUTH_COOKIE_NAME = "arthub_token";
const SEVEN_DAYS = 60 * 60 * 24 * 7;

export interface JwtPayload {
  sub: string;
  name: string;
  email: string;
  role: AppRole;
  exp: number;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

function getSecret() {
  return process.env.JWT_SECRET || "arthub-local-dev-secret-key-2026";
}

const b64 = (v: string | Buffer) =>
  Buffer.from(v).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");

export function signToken(payload: Omit<JwtPayload, "exp">) {
  const header = b64(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = b64(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + SEVEN_DAYS }));
  const sig = b64(crypto.createHmac("sha256", getSecret()).update(`${header}.${body}`).digest());
  return `${header}.${body}.${sig}`;
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    const [h, p, s] = token.split(".");
    if (!h || !p || !s) return null;
    const expected = b64(crypto.createHmac("sha256", getSecret()).update(`${h}.${p}`).digest());
    if (s.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(expected))) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(p, "base64url").toString("utf8")) as JwtPayload;
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hex] = stored.split(":");
  if (!salt || !hex) return false;
  const a = crypto.scryptSync(password, salt, 64);
  const b = Buffer.from(hex, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function getRedirectByRole(role: AppRole) {
  if (role === "artist") return "/dashboard/artist";
  if (role === "admin") return "/dashboard/admin";
  return "/";
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const bearer = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7)
    : undefined;
  const token = req.cookies?.[AUTH_COOKIE_NAME] || bearer;
  const session = token ? verifyToken(token) : null;
  if (!session) {
    return res.status(401).json({ message: "Unauthorized", user: null });
  }
  req.user = session;
  return next();
}
