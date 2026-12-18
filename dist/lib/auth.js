"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AUTH_COOKIE_NAME = void 0;
exports.signToken = signToken;
exports.verifyToken = verifyToken;
exports.hashPassword = hashPassword;
exports.verifyPassword = verifyPassword;
exports.getRedirectByRole = getRedirectByRole;
const crypto_1 = __importDefault(require("crypto"));
exports.AUTH_COOKIE_NAME = "arthub_token";
const SEVEN_DAYS = 60 * 60 * 24 * 7;
function getSecret() {
    return process.env.JWT_SECRET || "arthub-local-dev-secret-key-2026";
}
const b64 = (v) => Buffer.from(v).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
function signToken(payload) {
    const header = b64(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const body = b64(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + SEVEN_DAYS }));
    const sig = b64(crypto_1.default.createHmac("sha256", getSecret()).update(`${header}.${body}`).digest());
    return `${header}.${body}.${sig}`;
}
function verifyToken(token) {
    try {
        const [h, p, s] = token.split(".");
        if (!h || !p || !s)
            return null;
        const expected = b64(crypto_1.default.createHmac("sha256", getSecret()).update(`${h}.${p}`).digest());
        if (s.length !== expected.length || !crypto_1.default.timingSafeEqual(Buffer.from(s), Buffer.from(expected))) {
            return null;
        }
        const decoded = JSON.parse(Buffer.from(p, "base64url").toString("utf8"));
        if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000))
            return null;
        return decoded;
    }
    catch {
        return null;
    }
}
function hashPassword(password) {
    const salt = crypto_1.default.randomBytes(16).toString("hex");
    const hash = crypto_1.default.scryptSync(password, salt, 64).toString("hex");
    return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
    const [salt, hex] = stored.split(":");
    if (!salt || !hex)
        return false;
    const a = crypto_1.default.scryptSync(password, salt, 64);
    const b = Buffer.from(hex, "hex");
    return a.length === b.length && crypto_1.default.timingSafeEqual(a, b);
}
function getRedirectByRole(role) {
    if (role === "artist")
        return "/dashboard/artist";
    if (role === "admin")
        return "/dashboard/admin";
    return "/";
}
