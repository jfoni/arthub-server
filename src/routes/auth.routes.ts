import { Router } from "express";
import { User, type AppRole } from "../models/User";
import {
  AUTH_COOKIE_NAME,
  getRedirectByRole,
  hashPassword,
  requireAuth,
  signToken,
  verifyPassword,
  type AuthRequest,
} from "../middleware/auth";

const router = Router();

const cookieOpts = {
  httpOnly: true,
  sameSite: (process.env.NODE_ENV === "production" ? "none" : "lax") as "none" | "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

router.post("/register", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const confirmPassword = String(req.body.confirmPassword || "");
    const role: AppRole = req.body.role === "artist" ? "artist" : "user";

    if (!name || !email || !password || password !== confirmPassword || password.length < 8) {
      return res.status(400).json({ message: "Invalid registration details." });
    }
    if (await User.findOne({ email })) {
      return res.status(409).json({ message: "Email is already registered." });
    }

    const user = await User.create({
      name,
      email,
      passwordHash: hashPassword(password),
      role,
      provider: "credentials",
    });

    const token = signToken({ sub: String(user._id), name: user.name, email: user.email, role: user.role });
    res.cookie(AUTH_COOKIE_NAME, token, cookieOpts);
    return res.status(201).json({
      token,
      redirectTo: "/",
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        subscriptionTier: user.subscriptionTier,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Registration failed." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email });
    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = signToken({ sub: String(user._id), name: user.name, email: user.email, role: user.role });
    res.cookie(AUTH_COOKIE_NAME, token, cookieOpts);
    return res.json({
      token,
      redirectTo: getRedirectByRole(user.role),
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        subscriptionTier: user.subscriptionTier,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Login failed." });
  }
});

router.post("/google-exchange", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const name = String(req.body.name || "ArtHub Member").trim();
    const role: AppRole = req.body.role === "artist" ? "artist" : "user";
    if (!email) return res.status(400).json({ message: "Email required." });

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ name, email, role, provider: "google" });
    }

    const token = signToken({ sub: String(user._id), name: user.name, email: user.email, role: user.role });
    res.cookie(AUTH_COOKIE_NAME, token, cookieOpts);
    return res.json({
      token,
      redirectTo: getRedirectByRole(user.role),
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        subscriptionTier: user.subscriptionTier,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "OAuth exchange failed." });
  }
});

router.get("/me", requireAuth, async (req: AuthRequest, res) => {
  const user = await User.findById(req.user!.sub).select("-passwordHash");
  if (!user) return res.status(401).json({ user: null });
  return res.json({ user });
});

router.post("/logout", (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: cookieOpts.sameSite,
    secure: cookieOpts.secure,
    path: "/",
  });
  return res.json({ ok: true });
});

export default router;
