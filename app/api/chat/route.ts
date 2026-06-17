import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

function getMovieBlocks(database: string) {
  return database
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
}

export async function POST(req: Request) {
  const { message } = await req.json();
  const q = message.toLowerCase();

  const filePath = path.join(process.cwd(), "movies.txt");
  const movieDatabase = fs.readFileSync(filePath, "utf-8");
  const movieBlocks = getMovieBlocks(movieDatabase);

  let matchedBlocks = movieBlocks.filter((block) => {
    const b = block.toLowerCase();

    if (q.includes("telugu") && q.includes("thriller")) {
      return b.includes("language: telugu") && b.includes("thriller");
    }

    if (q.includes("telugu") && q.includes("action")) {
      return b.includes("language: telugu") && b.includes("action");
    }

    if (q.includes("christopher nolan")) {
      return b.includes("director: christopher nolan");
    }

    const movieName = block.split(":")[0].toLowerCase();
    return q.includes(movieName);
  });

  if (matchedBlocks.length === 0) {
    matchedBlocks = [];
  }

  const context =
    matchedBlocks.length > 0
      ? matchedBlocks.join("\n\n")
      : "No matching movie found in database.";

  const prompt = `
You are Sukhavasi Movie AI.

Use ONLY this movie information:

${context}

Rules:
- Do not make up facts.
- If there is no matching movie data, say: "I don't have that movie in my database yet."
- Keep the answer short and clear.
- If recommending movies, list them neatly.

User question: ${message}
`;

  const response = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama3.2",
      prompt,
      stream: false,
    }),
  });

  const data = await response.json();

  return NextResponse.json({
    reply: data.response,
  });
}