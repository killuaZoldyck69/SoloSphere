import express from "express";
import { generateJobDescription } from "../utils/gemini.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// POST /api/ai/generate-description - Generate job description using AI
router.post("/ai/generate-description", authenticate, async (req, res) => {
  try {
    console.log("Received AI generation request:", req.body);

    const { title, category } = req.body;

    if (!title || !category) {
      return res.status(400).json({
        message: "Title and category are required",
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        message:
          "AI service is not configured. Please contact the administrator.",
      });
    }

    const description = await generateJobDescription(title, category);

    console.log("Description generated, sending response");
    res.json({
      description,
      message: "Description generated successfully",
    });
  } catch (error) {
    console.error("Generate description error:", error);
    res.status(500).json({
      message:
        error.message || "Failed to generate description. Please try again.",
      error: error.message,
    });
  }
});

export default router;
