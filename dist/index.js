"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const auth_1 = require("./lib/auth");
const app = (0, express_1.default)();
const PORT = Number(process.env.PORT || 5000);
app.use((0, cors_1.default)({ origin: process.env.CLIENT_URL || "http://localhost:3000", credentials: true }));
app.use(express_1.default.json());
app.use((0, cookie_parser_1.default)());
app.get("/", (_req, res) => res.json({ ok: true, service: "arthub-server" }));
app.get("/api/auth/me", (req, res) => {
    const token = req.cookies?.[auth_1.AUTH_COOKIE_NAME];
    const session = token ? (0, auth_1.verifyToken)(token) : null;
    if (!session)
        return res.status(401).json({ user: null });
    return res.json({ user: session });
});
app.post("/api/auth/logout", (_req, res) => {
    res.clearCookie(auth_1.AUTH_COOKIE_NAME, { path: "/" });
    return res.json({ ok: true });
});
app.listen(PORT, () => console.log(`ArtHub server running on http://localhost:${PORT}`));
