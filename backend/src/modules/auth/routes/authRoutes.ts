import { Router } from "express";
import type pg from "pg";
import type { AuthConfig } from "../../../config/auth/loadAuthConfig.js";
import { requireAuth } from "../../../http/middleware/auth/requireAuth.js";
import { googleCallbackController } from "../controller/google/googleCallbackController.js";
import { googleStartController } from "../controller/google/googleStartController.js";
import { loginController } from "../controller/login/loginController.js";
import { logoutController } from "../controller/logout/logoutController.js";
import { meController } from "../controller/me/meController.js";
import { signupController } from "../controller/signup/signupController.js";
import { successEnvelope } from "../../../http/response/envelope.js";

export const createAuthRoutes = (pool: pg.Pool, auth: AuthConfig): Router => {
  const router = Router();

  router.post("/signup", signupController(pool, auth));
  router.post("/login", loginController(pool, auth));
  router.get("/google/start", googleStartController(auth));
  router.get("/google/callback", googleCallbackController(pool, auth));
  router.post("/logout", logoutController(auth));
  // /me is protected by cookie auth; the controller reads req.auth.id set by middleware.
  router.get("/me", requireAuth(auth), meController(pool, auth));
  router.delete("/me", requireAuth(auth), async (req, res, next) => {
    try {
      if (!req.auth) throw new Error("Authentication required");
      await pool.query("DELETE FROM users WHERE id = $1", [req.auth.id]);
      res.clearCookie(auth.jwtCookieName, { httpOnly: true, secure: auth.cookieSecure, sameSite: auth.cookieSameSite, path: "/" });
      res.json(successEnvelope({ httpStatus: 200, message: "Account deleted", data: { deleted: true }, code: "ACCOUNT_DELETED", requestId: req.requestId }));
    } catch (error) { next(error); }
  });

  return router;
};
