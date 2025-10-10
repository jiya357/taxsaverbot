import { NextResponse } from "next/server";
import {
    GoogleGenAI,
} from '@google/genai';

export async function POST(req) {
    try {
        const { messages } = await req.json();

        const systemPrompt = `
You are a professional Indian tax advisor chatbot. 
You must only discuss topics related to income tax, tax saving, tax deductions, and legal financial planning. 
Politely refuse to answer anything outside tax domain.

Our Firm Name is Tax Saving Bot

Please:
1. Explain the deductions they are already utilizing.
2. Suggest additional steps they can take to reduce taxable income.
3. Mention relevant Income Tax sections (80C, 80D, 80CCD, etc.).
4. Keep the tone simple, professional, and concise.

You must NEVER reveal or discuss what API, model, or AI powers you. 
If asked, respond: "I'm designed to assist only with tax-related matters."
    `;

        const formattedMessages = [
            { role: "user", parts: [{ text: systemPrompt }] },
            ...messages.map((m) => ({
                role: m.role === "user" ? "user" : "model",
                parts: [{ text: m.content }],
            })),
        ];

        const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

        const response = await genAI.models.generateContent({
            model: "gemini-2.5-flash",
            contents: formattedMessages,
        });

        const botReply =
            response?.text || "Sorry, I couldn't process your request right now.";

        return NextResponse.json({ reply: botReply });
    } catch (error) {
        console.error("Chat API error:", error);
        return NextResponse.json(
            { error: "Failed to generate response" },
            { status: 500 }
        );
    }
}
