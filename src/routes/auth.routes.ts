import { Router } from "express";
import { signUp, signIn, refresh, me, logout, forgotPassword, resetPassword } from "../controllers/auth.controller";
import { validate } from "../middleware/validate";
import { signUpSchema, signInSchema, forgotPasswordSchema, resetPasswordSchema } from "../validations/auth.validation";

const router = Router();

router.get("/me", me);

router.post("/refresh", refresh);
router.post("/signup", validate(signUpSchema), signUp);
router.post("/signin", validate(signInSchema), signIn);
router.post("/logout", logout);

router.post("/forgot-password", validate(forgotPasswordSchema), forgotPassword);
router.post("/reset-password", validate(resetPasswordSchema), resetPassword);

export default router;
