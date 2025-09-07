import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: text,
    });

    return response.data[0].embedding;
  } catch (error) {
    console.error('Error generating embedding:', error);
    throw new Error('Failed to generate embedding');
  }
}

export async function generateAnswer(context: string, question: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini', // ✅ prefer lightweight, fast, cheaper
      messages: [
        {
          role: 'system',
          content: `You are a helpful assistant that answers questions based on the provided context. 
          Use only the information from the context to answer questions. 
          If the answer cannot be found in the context, say "I cannot find the answer to this question in the provided document."`
        },
        {
          role: 'user',
          content: `Context: ${context}\n\nQuestion: ${question}`
        }
      ],
      temperature: 0.7,
      max_completion_tokens: 500, // ✅ correct field in v4
    });

    return response.choices[0]?.message?.content ?? 'No response generated.';
  } catch (error) {
    console.error('Error generating answer:', error);
    throw new Error('Failed to generate answer');
  }
}

export { openai };
