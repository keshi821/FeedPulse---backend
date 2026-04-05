import express from "express";
import rateLimit from "express-rate-limit";
import { createFeedback, getFeedbacks, getFeedbackById, updateFeedbackStatus, deleteFeedback, getFeedbackSummary } from "../controllers/feedback.controller.js";
import { protectAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

const submitLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5,
    message: { success: false, error: "Rate Limit", message: "Too many feedback submissions from this IP, please try again later." }
});

router.post("/", submitLimiter, createFeedback);
router.get("/", protectAdmin, getFeedbacks);
router.get("/summary", protectAdmin, getFeedbackSummary);
router.get("/:id", protectAdmin, getFeedbackById);
router.patch("/:id", protectAdmin, updateFeedbackStatus);
router.delete("/:id", protectAdmin, deleteFeedback);

export default router;