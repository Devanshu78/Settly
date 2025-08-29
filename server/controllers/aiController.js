import { GoogleGenAI } from "@google/genai";

const genAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function generateSummary(content) {
  const prompt = `Summarize the following document:\n\n${content}`;

  const result = await genAi.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });
  return result.text;
}

export async function generateTags(content) {
  const prompt = `Generate 5 relevant tags for this content (comma-separated):\n\n${content}`;

  const result = await genAi.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });
  const tags = result.text.split(",").map((tag) => tag.trim().toLowerCase());
  return tags;
}

export async function semanticSearch(query, documents) {
  try {
    const prompt = `You are an intelligent assistant. From the below documents, return the most relevant ones based on this query: "${query}"

Documents:\n${documents
      .map(
        (doc, i) => `[${i + 1}] Title: ${doc.title}, Content: ${doc.content}`
      )
      .join("\n\n")}

Return the index numbers of the most relevant documents.`;

    const result = await genAi.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    const output = result.text;

    console.log("Semantic Search Output:", output);

    const indexes = output.match(/\d+/g)?.map((i) => parseInt(i) - 1) || [];

    return indexes.map((i) => documents[i]);
  } catch (error) {
    console.error("Error in semanticSearch:", error.message);
    return [];
  }
}

export async function teamQA(question, documents) {
  try {
    const context = documents
      .map((doc) => `Title: ${doc.title}\nContent: ${doc.content}`)
      .join("\n\n");

    const prompt = `Using the following team documents, answer the question below.\n\nDocuments:\n${context}\n\nQuestion: ${question}`;

    const result = await genAi.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    console.log(result.usageMetadata.totalTokenCount);
    return result.text?.trim();
  } catch (error) {
    console.error("Error in teamQA:", error.message);
    return "Unable to answer the question at the moment.";
  }
}
