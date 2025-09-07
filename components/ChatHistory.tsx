'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Bot, FileText } from 'lucide-react';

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

interface ChatHistoryProps {
  messages: ChatMessage[];
}

export default function ChatHistory({ messages }: ChatHistoryProps) {
  if (messages.length === 0) {
    return (
      <Card className="p-8 text-center bg-white/30 backdrop-blur-sm border border-white/20">
        <Bot className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-600 mb-2">
          Ready to Answer Questions
        </h3>
        <p className="text-sm text-gray-500">
          Upload a PDF document and start asking questions about its content.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4 max-h-96 overflow-y-auto">
      {messages.map((message) => (
        <Card
          key={message.id}
          className={`p-4 ${
            message.type === 'question'
              ? 'bg-blue-50/50 border-blue-200/50 ml-8'
              : 'bg-white/50 border-white/20 mr-8'
          } backdrop-blur-sm`}
        >
          <div className="flex items-start space-x-3">
            <div
              className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                message.type === 'question'
                  ? 'bg-blue-500 text-white'
                  : 'bg-emerald-500 text-white'
              }`}
            >
              {message.type === 'question' ? (
                <User className="w-4 h-4" />
              ) : (
                <Bot className="w-4 h-4" />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-sm font-medium text-gray-900">
                  {message.type === 'question' ? 'You' : 'AI Assistant'}
                </span>
                <span className="text-xs text-gray-500">
                  {message.timestamp}
                </span>
              </div>
              
              <div className="text-sm text-gray-700 leading-relaxed">
                {message.content}
              </div>
              
              {message.sources && message.sources.length > 0 && (
                <div className="mt-3 space-y-2">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-gray-400" />
                    <span className="text-xs font-medium text-gray-600">
                      Sources:
                    </span>
                  </div>
                  <div className="space-y-2">
                    {message.sources.map((source, index) => (
                      <div key={index} className="bg-gray-50/50 rounded-lg p-3">
                        <div className="flex items-center space-x-2 mb-1">
                          <Badge variant="outline" className="text-xs">
                            {source.filename}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            Section {source.chunkIndex + 1}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 leading-relaxed">
                          {source.preview}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}