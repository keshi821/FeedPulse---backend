import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const analyzeFeedback = async (title, description) => {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
Analyse this product feedback.
Return ONLY JSON:
{
 category,
 sentiment,
 priority_score,
 summary,
 tags
}

Title: ${title}
Description: ${description}
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const cleanText = text.replace(/```json\n?|\n?```/gi, '').trim();

    return JSON.parse(cleanText);
};

export const getTrendSummary = async (aggregatedText) => {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
You are a product manager analyzing user feedback.
Analyze the following recent feedback items and provide a concise summary of the top 3 themes or trends.
Keep it under 3-4 sentences total, outputting plain text.

Recent Feedback:
${aggregatedText}
`;

    const result = await model.generateContent(prompt);
    return result.response.text().trim();
};