import { NextResponse } from "next/server";
import {
    GoogleGenAI,
} from '@google/genai';

export async function POST(req) {
    try {
        const body = await req.json();
        const {
            age,
            income,
            investment80C,
            homeLoanInterest,
            medicalInsurance,
            otherDeductions,
        } = body;

        const prompt = `
You are a professional Indian tax advisor. Based on the following details, provide practical and legal tax-saving suggestions:

Our Firm Name is Tax Saving Bot

- Age: ${age}
- Annual Income: ₹${income}
- Investment under Section 80C: ₹${investment80C}
- Home Loan Interest: ₹${homeLoanInterest}
- Medical Insurance Premium (Section 80D): ₹${medicalInsurance}
- Other Deductions (NPS, Donations, etc.): ₹${otherDeductions}

Please:
1. Explain the deductions they are already utilizing.
2. Suggest additional steps they can take to reduce taxable income.
3. Mention relevant Income Tax sections (80C, 80D, 80CCD, etc.).
4. Keep the tone simple, professional, and concise.
5. Provide information in a simpler way.
    `;
        
        const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

        const response = await genAI.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        const suggestion =
            response?.text ||
            "Sorry, I couldn’t generate tax suggestions at the moment.";

        return NextResponse.json({ suggestion });
    } catch (error) {
        console.error("Gemini API error:", error);
        return NextResponse.json(
            { error: "Failed to generate suggestions" },
            { status: 500 }
        );
    }
}
