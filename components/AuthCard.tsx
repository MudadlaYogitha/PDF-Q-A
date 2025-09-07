'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock, Key } from 'lucide-react';

interface AuthCardProps {
  onAuth: (token: string, sessionId: string) => void;
  onError: (error: string) => void;
}

export default function AuthCard({ onAuth, onError }: AuthCardProps) {
  const [apiSecret, setApiSecret] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!apiSecret.trim()) {
      onError('API secret is required');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ apiSecret }),
      });

      const result = await response.json();

      if (response.ok) {
        onAuth(result.token, result.sessionId);
      } else {
        onError(result.error || 'Authentication failed');
      }
    } catch (error) {
      console.error('Auth error:', error);
      onError('Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto p-6 bg-white/70 backdrop-blur-sm border border-white/30">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Lock className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Secure Access
        </h2>
        <p className="text-sm text-gray-600">
          Enter your API secret to access the PDF Q&A system
        </p>
      </div>

      <form onSubmit={handleAuth} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="apiSecret" className="text-sm font-medium text-gray-700">
            API Secret
          </Label>
          <div className="relative">
            <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              id="apiSecret"
              type="password"
              value={apiSecret}
              onChange={(e) => setApiSecret(e.target.value)}
              placeholder="Enter your API secret"
              className="pl-10"
              disabled={isLoading}
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={!apiSecret.trim() || isLoading}
          className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
        >
          {isLoading ? (
            <>
              <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
              Authenticating...
            </>
          ) : (
            'Authenticate'
          )}
        </Button>
      </form>

      <div className="mt-4 p-3 bg-amber-50/50 rounded-lg border border-amber-200/50">
        <p className="text-xs text-amber-700">
          <strong>Demo Secret:</strong> Use "pdf-qa-api-secret-2024" for testing
        </p>
      </div>
    </Card>
  );
}