import { NextRequest, NextResponse } from 'next/server';
import { getAuthToken, verifyToken } from '@/lib/auth';
import { generateEmbedding, generateAnswer } from '@/lib/openai';
import { vectorStore } from '@/lib/vector-store';

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const token = getAuthToken(request);
    if (!token) {
      return NextResponse.json(
        { error: 'Authorization token required' },
        { status: 401 }
      );
    }

    const authPayload = verifyToken(token);
    if (!authPayload) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    const { question } = await request.json();

    if (!question?.trim()) {
      return NextResponse.json(
        { error: 'Question is required' },
        { status: 400 }
      );
    }

    // Check if user has uploaded documents
    if (!vectorStore.hasDocuments(authPayload.sessionId)) {
      return NextResponse.json(
        { error: 'Please upload a PDF document first' },
        { status: 400 }
      );
    }

    // Generate embedding for the question
    const questionEmbedding = await generateEmbedding(question);

    // Find similar document chunks
    const relevantChunks = vectorStore.findSimilar(
      authPayload.sessionId,
      questionEmbedding,
      3
    );

    if (relevantChunks.length === 0) {
      return NextResponse.json({
        answer: 'No relevant information found in the document for your question.',
        sources: [],
      });
    }

    // Combine relevant chunks as context
    const context = relevantChunks
      .map(chunk => chunk.content)
      .join('\n\n');

    // Generate answer using OpenAI
    const answer = await generateAnswer(context, question);

    // Prepare source information
    const sources = relevantChunks.map(chunk => ({
      filename: chunk.metadata.filename,
      chunkIndex: chunk.metadata.chunkIndex,
      preview: chunk.content.substring(0, 200) + '...',
    }));

    return NextResponse.json({
      answer,
      sources,
      question,
    });

  } catch (error) {
    console.error('Ask error:', error);
    return NextResponse.json(
      { error: 'Failed to process question. Please try again.' },
      { status: 500 }
    );
  }
}