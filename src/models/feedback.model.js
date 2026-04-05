import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema({
    title: { type: String, required: true, maxlength: 120 },
    description: { type: String, required: true, minlength: 20 },
    category: { type: String, enum: ["Bug", "Feature Request", "Improvement", "Other"] },
    status: { type: String, enum: ["New", "In Review", "Resolved"], default: "New" },

    submitterName: String,
    submitterEmail: String,

    ai_category: String,
    ai_sentiment: String,
    ai_priority: Number,
    ai_summary: String,
    ai_tags: [String],
    ai_processed: { type: Boolean, default: false }

}, { timestamps: true });

feedbackSchema.index({ status: 1 });
feedbackSchema.index({ category: 1 });
feedbackSchema.index({ ai_priority: -1 });
feedbackSchema.index({ createdAt: -1 });

export default mongoose.model("Feedback", feedbackSchema);