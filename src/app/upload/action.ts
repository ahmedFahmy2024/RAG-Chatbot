"use server"

import { PDFParse } from "pdf-parse";
import { db } from "@/lib/db-config";
import { documents } from "@/lib/db-schema";
import { getEmbeddings } from "@/lib/embeddings";
import { chunkContent } from "@/lib/chunking";

export async function processPdfFile(formData: FormData) {
    try {
        const file = formData.get("pdf") as File;
        const bytes = await file.arrayBuffer();
        const uint8Array = new Uint8Array(bytes);
        const pdfParser = new PDFParse(uint8Array);
        const data = await pdfParser.getText();

        if (!data.text || data.text.trim().length === 0) {
            return {
                success: false,
                error: "No text found in PDF"
            }
        }

        const chunks = await chunkContent(data.text);
        const embeddings = await getEmbeddings(chunks);

        const records = chunks.map((chunk, index) => ({
            content: chunk,
            embedding: embeddings[index],
        }));

        await db.insert(documents).values(records);

        return {
            success: true,
            message: `Successfully processed ${chunks.length} chunks`
        }

    } catch (error) {
        console.error("Error processing PDF file:", error);
        return {
            success: false,
            error: "failed to process PDF file"
        }
    }
}