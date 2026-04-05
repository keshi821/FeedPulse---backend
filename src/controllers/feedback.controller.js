// controllers/feedback.controller.js
import mongoose from "mongoose";
import Feedback from "../models/feedback.model.js";
import { analyzeFeedback, getTrendSummary } from "../services/aiService.js";

export const createFeedback = async (req, res) => {
    try {
        const { title, description } = req.body;
        if (!title || title.trim().length === 0) {
            return res.status(400).json({ success: false, error: "Validation Error", message: "Title is required" });
        }
        if (!description || description.trim().length < 20) {
            return res.status(400).json({ success: false, error: "Validation Error", message: "Description must be at least 20 characters" });
        }

        const feedback = new Feedback(req.body);

        // Call the AI Service
        try {
            const aiData = await analyzeFeedback(feedback.title, feedback.description);
            feedback.ai_category = aiData.category;
            feedback.ai_sentiment = aiData.sentiment;
            feedback.ai_priority = aiData.priority_score;
            feedback.ai_summary = aiData.summary;
            feedback.ai_tags = aiData.tags;
            feedback.ai_processed = true;
        } catch (aiError) {
            console.error("AI Analysis failed:", aiError);
            // Optionally set ai_processed to false, but wait, it defaults to false.
        }

        await feedback.save();

        res.status(201).json({
            success: true,
            data: feedback
        });

    } catch (err) {
        res.status(500).json({ success: false, error: "Server Error", message: err.message });
    }
};

export const getFeedbacks = async (req, res) => {
    try {
        const { category, status, sortBy, search, page = 1, limit = 10 } = req.query;
        let query = {};

        if (category) query.category = category;
        if (status) query.status = status;
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: "i" } },
                { ai_summary: { $regex: search, $options: "i" } }
            ];
        }

        let sort = { createdAt: -1 };
        if (sortBy === "priority_score") sort = { ai_priority: -1 };
        else if (sortBy === "sentiment") sort = { ai_sentiment: 1 };
        else if (sortBy === "date") sort = { createdAt: -1 };

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [feedbacks, total] = await Promise.all([
            Feedback.find(query).sort(sort).skip(skip).limit(parseInt(limit)),
            Feedback.countDocuments(query)
        ]);

        res.json({
            success: true,
            data: {
                feedbacks,
                pagination: {
                    total,
                    page: parseInt(page),
                    pages: Math.ceil(total / parseInt(limit))
                }
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: "Server Error", message: err.message });
    }
};

export const getFeedbackById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, error: "Bad Request", message: "Invalid ID format" });
        }
        
        const feedback = await Feedback.findById(id);
        if (!feedback) {
            return res.status(404).json({ success: false, error: "Not Found", message: "Feedback not found" });
        }
        res.json({ success: true, data: feedback });
    } catch (err) {
        res.status(500).json({ success: false, error: "Server Error", message: err.message });
    }
};

export const updateFeedbackStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, error: "Bad Request", message: "Invalid ID format" });
        }

        if (!status || !["New", "In Review", "Resolved"].includes(status)) {
            return res.status(400).json({ success: false, error: "Bad Request", message: "Invalid status" });
        }

        const feedback = await Feedback.findByIdAndUpdate(id, { status }, { new: true });
        if (!feedback) {
            return res.status(404).json({ success: false, error: "Not Found", message: "Feedback not found" });
        }
        
        res.json({ success: true, data: feedback });
    } catch (err) {
        res.status(500).json({ success: false, error: "Server Error", message: err.message });
    }
};

export const deleteFeedback = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, error: "Bad Request", message: "Invalid ID format" });
        }

        const feedback = await Feedback.findByIdAndDelete(id);
        if (!feedback) {
            return res.status(404).json({ success: false, error: "Not Found", message: "Feedback not found" });
        }

        res.json({ success: true, data: {} });
    } catch (err) {
        res.status(500).json({ success: false, error: "Server Error", message: err.message });
    }
};

export const getFeedbackSummary = async (req, res) => {
    try {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const recentFeedbacks = await Feedback.find({ createdAt: { $gte: sevenDaysAgo } });
        
        if (recentFeedbacks.length === 0) {
            return res.json({ success: true, data: { summary: "No recent feedback available for analysis." } });
        }

        const aggregatedText = recentFeedbacks.slice(0, 50).map(f => `Title: ${f.title}\nSummary: ${f.ai_summary || f.description}`).join("\n\n");
        
        try {
            const summary = await getTrendSummary(aggregatedText);
            res.json({ success: true, data: { summary } });
        } catch (aiError) {
            console.error("AI Summary generation failed:", aiError);
            res.status(500).json({ success: false, error: "AI Error", message: "Failed to generate summary" });
        }

    } catch (err) {
        res.status(500).json({ success: false, error: "Server Error", message: err.message });
    }
};