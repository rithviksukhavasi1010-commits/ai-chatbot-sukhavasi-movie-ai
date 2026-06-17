import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import path from "path";

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    const filePath = path.join(process.cwd(), "movies.txt");
    const movieDatabase = fs.readFileSync(filePath, "utf-8");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const prompt = `
You are Sukhavasi Movie AI, a movie assistant.

Use this movie database first:
${movieDatabase}

Rules:
- If the answer is in the database, use it.
- If the answer is not in the database, you can still answer using your movie knowledge.
- Keep answers short and clear.
- Only answer movie and entertainment questions.

User question: ${message}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    return NextResponse.json({
      reply: response.text,
    });
  } catch (error) {
    return NextResponse.json({
      reply: "🎬 Sukhavasi Movie AI is busy right now. Please try again later.",
    });
  }
}