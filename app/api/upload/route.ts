// app/api/upload/route.ts
import { NextRequest, NextResponse } from "next/server";
import { Buffer } from "buffer";
import { getAuthToken, verifyToken } from "@/lib/auth";
import { extractTextFromPDF, chunkText } from "@/lib/pdf-processor";
import { generateEmbedding } from "@/lib/openai";
import { vectorStore } from "@/lib/vector-store";
import { v4 as uuidv4 } from "uuid";

/**
 * Ensure we run in Node runtime (so Buffer, fs, and other Node APIs are available).
 * If you intentionally want Edge runtime, remove this and adjust code to avoid Node APIs.
 */
export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    // ---------- Auth ----------
    const token = getAuthToken(request);
    if (!token) {
      return NextResponse.json({ error: "Authorization token required" }, { status: 401 });
    }

    // verifyToken may be sync or async depending on your implementation
    const authPayload = await verifyToken(token);
    if (!authPayload) {
      return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 });
    }

    // ---------- Parse multipart form data ----------
    const formData = await request.formData();
    const fileRaw = formData.get("pdf");

    if (!fileRaw) {
      return NextResponse.json(
        { error: 'No file found. Make sure the form field name is "pdf".' },
        { status: 400 }
      );
    }

    // fileRaw can be a File (Blob) object or a string depending on client; handle both
    if (typeof fileRaw === "string") {
      return NextResponse.json(
        { error: "Invalid file upload: expected binary file upload (not string)" },
        { status: 400 }
      );
    }

    const file = fileRaw as File;
    const filename = file.name ?? `upload-${Date.now()}.pdf`;
    const fileType = file.type ?? "";

    // Accept by MIME-type or extension fallback
    if (fileType !== "application/pdf" && !filename.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json({ error: "Please upload a PDF file" }, { status: 400 });
    }

    // ---------- Extract text from PDF ----------
    // Buffer is available because runtime='nodejs'
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const text = await extractTextFromPDF(buffer);
    if (!text || !text.trim()) {
      return NextResponse.json({ error: "No readable text found in the PDF" }, { status: 400 });
    }

    // ---------- Chunking ----------
    const chunks = chunkText(text);
    if (!Array.isArray(chunks) || chunks.length === 0) {
      return NextResponse.json({ error: "Chunking returned no content" }, { status: 500 });
    }

    // ---------- Validate vector store and embedding function ----------
    if (!vectorStore || typeof (vectorStore as any).addDocument !== "function") {
      console.error("vectorStore is not configured correctly:", vectorStore);
      return NextResponse.json(
        { error: "Server misconfiguration: vector store not available" },
        { status: 500 }
      );
    }
    if (typeof generateEmbedding !== "function") {
      console.error("generateEmbedding is not a function:", generateEmbedding);
      return NextResponse.json(
        { error: "Server misconfiguration: embedding generator not available" },
        { status: 500 }
      );
    }

    // ---------- Create embeddings (sequentially to avoid rate-limits) ----------
    const documentChunks: Array<any> = [];
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      // Defensive: ensure chunk is string
      const chunkTextStr = typeof chunk === "string" ? chunk : String(chunk);

      const embedding = await generateEmbedding(chunkTextStr);
      if (!Array.isArray(embedding)) {
        // protect against bad embedding responses
        console.error("Embedding function returned unexpected value:", embedding);
        return NextResponse.json(
          { error: "Embedding function returned invalid result" },
          { status: 500 }
        );
      }

      documentChunks.push({
        id: uuidv4(),
        content: chunkTextStr,
        embedding,
        metadata: {
          filename,
          chunkIndex: i,
          uploadedAt: new Date().toISOString(),
          uploaderSessionId: authPayload.sessionId ?? null,
        },
      });
    }

    // ---------- Store documents in vector DB (awaitable) ----------
    // Some vector store implementations are async; await to catch errors
    await (vectorStore as any).addDocument(authPayload.sessionId, documentChunks);

    return NextResponse.json({
      success: true,
      message: "PDF processed successfully",
      filename,
      chunksProcessed: chunks.length,
      textLength: text.length,
    });
  } catch (err: any) {
    console.error("Upload error:", err);
    // Return original message when safe in dev; generic in prod
    const message = err?.message ? String(err.message) : "Failed to process PDF. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
