import { embed, embedMany } from "ai";
import { google } from "@ai-sdk/google";

// singular for search query
export async function getEmbedding(text: string) {
    const input = text.replace("\n", " ");

    const { embedding } = await embed({
        model: google.textEmbeddingModel("text-embedding-004"),
        value: input,
    });

    return embedding;
}

// patch for multiple documents
export async function getEmbeddings(texts: string[]) {
    const input = texts.map((text) => text.replace("\n", " "));

    const { embeddings } = await embedMany({
        model: google.textEmbeddingModel("text-embedding-004"),
        values: input,
    });

    return embeddings;
}