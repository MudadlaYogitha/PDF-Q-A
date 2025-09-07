'use client';

import { useState, useEffect } from 'react';
import { Toaster, toast } from 'sonner';
import AuthCard from '@/components/AuthCard';
import FileUpload from '@/components/FileUpload';
import QuestionInput from '@/components/QuestionInput';
import ChatHistory from '@/components/ChatHistory';
import { Button } from '@/components/ui/button';
import { FileText, LogOut, Sparkles } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface ChatMessage {
  id: string;
  type: 'question' | 'answer';
  content: string;
  timestamp: string;
  sources?: Array<{
    filename: string;
    chunkIndex: number;
    preview: string;
  }>;
}

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [hasUploadedDocument, setHasUploadedDocument] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isAsking, setIsAsking] = useState(false);

  const handleAuth = (token: string, session: string) => {
    setAuthToken(token);
    setSessionId(session);
    setIsAuthenticated(true);
    toast.success('Successfully authenticated!');
  };

  const handleAuthError = (error: string) => {
    toast.error(error);
  };

  const handleUploadSuccess = (result: any) => {
    setHasUploadedDocument(true);
    toast.success(`PDF processed successfully! ${result.chunksProcessed} sections ready for questions.`);
  };

  const handleUploadError = (error: string) => {
    toast.error(error);
  };

  const handleAsk = async (question: string) => {
    if (!authToken) {
      toast.error('Please authenticate first');
      return;
    }

    setIsAsking(true);

    // Add user question to chat
    const questionMessage: ChatMessage = {
      id: uuidv4(),
      type: 'question',
      content: question,
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages(prev => [...prev, questionMessage]);

    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify({ question }),
      });

      const result = await response.json();

      if (response.ok) {
        const answerMessage: ChatMessage = {
          id: uuidv4(),
          type: 'answer',
          content: result.answer,
          timestamp: new Date().toLocaleTimeString(),
          sources: result.sources,
        };

        setMessages(prev => [...prev, answerMessage]);
      } else {
        toast.error(result.error || 'Failed to get answer');
      }
    } catch (error) {
      console.error('Ask error:', error);
      toast.error('Failed to get answer. Please try again.');
    } finally {
      setIsAsking(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setAuthToken(null);
    setSessionId(null);
    setHasUploadedDocument(false);
    setMessages([]);
    toast.info('Logged out successfully');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="w-full max-w-4xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-4">
              <FileText className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              PDF Q&A Assistant
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Upload any PDF document and ask intelligent questions about its content using advanced AI
            </p>
          </div>
          
          <AuthCard onAuth={handleAuth} onError={handleAuthError} />
        </div>
        <Toaster position="top-right" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">PDF Q&A Assistant</h1>
              <p className="text-sm text-gray-600">Session ID: {sessionId?.substring(0, 8)}...</p>
            </div>
          </div>
          
          <Button
            onClick={handleLogout}
            variant="outline"
            size="sm"
            className="border-gray-300 hover:border-gray-400"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Upload and Input */}
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <Sparkles className="w-5 h-5 mr-2 text-blue-500" />
                Upload Document
              </h2>
              <FileUpload
                onUploadSuccess={handleUploadSuccess}
                onUploadError={handleUploadError}
                isAuthenticated={isAuthenticated}
                authToken={authToken}
              />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <Sparkles className="w-5 h-5 mr-2 text-emerald-500" />
                Ask Questions
              </h2>
              <QuestionInput
                onAsk={handleAsk}
                isLoading={isAsking}
                disabled={!hasUploadedDocument}
              />
              
              {!hasUploadedDocument && (
                <p className="text-sm text-gray-500 mt-2 text-center">
                  Upload a PDF document to start asking questions
                </p>
              )}
            </div>
          </div>

          {/* Right Column - Chat History */}
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
              <Sparkles className="w-5 h-5 mr-2 text-purple-500" />
              Conversation
            </h2>
            <ChatHistory messages={messages} />
          </div>
        </div>
      </div>
      
      <Toaster position="top-right" />
    </div>
  );
}