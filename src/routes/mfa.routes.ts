import { Router } from "express";
import { setupMfa, verifyMfa, disableMfa } from "../controllers/mfa.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate);

router.post("/setup", setupMfa);
router.post("/verify", verifyMfa);
router.post("/disable", disableMfa);

export default router;
