# Mini PDF Q&A App

A Next.js application that enables users to upload PDF documents and ask questions about their content using OpenAI's API with Retrieval-Augmented Generation (RAG).

## Features

- **Secure Authentication**: JWT-based authentication with API secret protection
- **PDF Processing**: Text extraction and chunking from uploaded PDF files
- **Vector Embeddings**: Generate embeddings using OpenAI's text-embedding-3-small model
- **RAG-based Q&A**: Intelligent question answering using GPT-4 with document context
- **Real-time Chat Interface**: Interactive chat-style Q&A experience
- **Source Attribution**: Shows relevant document sections for each answer
- **Responsive Design**: Modern UI with Tailwind CSS and shadcn/ui components

## Tech Stack

- **Framework**: Next.js 13 with App Router
- **AI Integration**: OpenAI API (GPT-4, text-embedding-3-small)
- **PDF Processing**: pdf-parse library
- **Authentication**: JWT with custom API secret
- **Vector Storage**: In-memory vector store with cosine similarity
- **UI Components**: shadcn/ui with Tailwind CSS
- **File Upload**: HTML5 file upload with drag-and-drop

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- OpenAI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd pdf-qa-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   
   The `.env.local` file is already configured with:
   ```
   OPENAI_API_KEY=your-provided-openai-key
   JWT_SECRET=your-super-secure-jwt-secret-key-here-make-it-long-and-random
   API_SECRET=pdf-qa-api-secret-2024
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Access the application**
   - Open http://localhost:3000
   - Use API secret: `pdf-qa-api-secret-2024` to authenticate

## Usage Guide

### Authentication
1. Enter the API secret: `pdf-qa-api-secret-2024`
2. Click "Authenticate" to get a JWT token

### Upload PDF
1. Click "Select PDF File" or drag-and-drop a PDF
2. Wait for processing (text extraction + embeddings generation)
3. Success message confirms document is ready

### Ask Questions
1. Type questions about the PDF content
2. Press Enter or click "Ask Question"
3. View AI responses with source references

## API Endpoints

### POST /api/auth
Authenticates users and returns JWT token.

**Request:**
```json
{
  "apiSecret": "pdf-qa-api-secret-2024"
}
```

**Response:**
```json
{
  "token": "jwt-token",
  "sessionId": "unique-session-id",
  "expiresIn": "24h"
}
```

### POST /api/upload
Uploads and processes PDF files (requires authentication).

**Headers:** 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Response:**
```json
{
  "success": true,
  "message": "PDF processed successfully",
  "filename": "document.pdf",
  "chunksProcessed": 15,
  "textLength": 5000
}
```

### POST /api/ask
Processes questions and returns AI-generated answers (requires authentication).

**Headers:**
- `Authorization: Bearer <token>`
- `Content-Type: application/json`

**Request:**
```json
{
  "question": "What is the main topic of this document?"
}
```

**Response:**
```json
{
  "answer": "AI-generated response based on document context",
  "sources": [
    {
      "filename": "document.pdf",
      "chunkIndex": 3,
      "preview": "Relevant text excerpt..."
    }
  ],
  "question": "What is the main topic of this document?"
}
```

## Technical Approach

### PDF Processing Pipeline
1. **Upload**: Receive PDF file via multipart form data
2. **Text Extraction**: Use pdf-parse to extract plain text
3. **Chunking**: Split text into overlapping chunks (1000 chars, 200 overlap)
4. **Embedding**: Generate vector embeddings for each chunk using OpenAI
5. **Storage**: Store embeddings in in-memory vector database

### RAG Implementation
1. **Query Processing**: Generate embedding for user question
2. **Similarity Search**: Find most relevant document chunks using cosine similarity
3. **Context Assembly**: Combine relevant chunks as context
4. **Answer Generation**: Use GPT-4 with assembled context to generate answers
5. **Source Attribution**: Return relevant chunk information for transparency

### Security Features
- **Authentication**: JWT-based session management
- **API Protection**: All endpoints require valid JWT tokens
- **Session Isolation**: Each user session has isolated document storage
- **Input Validation**: Comprehensive validation for all inputs
- **Error Handling**: Graceful error handling with user-friendly messages

## Architecture Highlights

### Modular Design
- **Separate API routes**: Authentication, upload, and Q&A endpoints
- **Component-based UI**: Reusable React components
- **Utility libraries**: Dedicated modules for PDF processing, OpenAI integration, and vector operations

### Scalability Considerations
- **Stateless design**: JWT-based authentication enables horizontal scaling
- **Vector database abstraction**: Easy to replace in-memory storage with persistent solutions
- **Chunking strategy**: Optimized for both accuracy and performance
- **Error boundaries**: Robust error handling at all levels

## Production Considerations

For production deployment, consider:

1. **Persistent Vector Storage**: Replace in-memory store with Pinecone, Weaviate, or PostgreSQL with pgvector
2. **File Storage**: Use AWS S3, Google Cloud Storage, or similar for PDF storage
3. **Database**: Add PostgreSQL for user management and session persistence
4. **Caching**: Implement Redis for embedding caching
5. **Rate Limiting**: Add rate limiting for API endpoints
6. **Monitoring**: Implement logging and monitoring with services like DataDog or New Relic
7. **Security**: Enhanced authentication with OAuth, API key management

## License

This project is created for evaluation purposes and demonstrates integration of modern web technologies with AI capabilities.