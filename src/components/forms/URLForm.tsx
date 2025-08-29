'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ApiResponse, ScrapedData } from '@/types/api';

interface URLFormProps {
  onSubmit?: (url: string) => void;
  onResults?: (data: ScrapedData) => void;
}

export const URLForm: React.FC<URLFormProps> = ({ onSubmit, onResults }) => {
  const [url, setUrl] = useState('');
  const [isValid, setIsValid] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [includeCompetitive, setIncludeCompetitive] = useState(false);
  const [includeAIAnalysis, setIncludeAIAnalysis] = useState(false);

  const validateURL = (value: string) => {
    if (!value) return true;
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const valid = validateURL(url);
    setIsValid(valid);
    setError('');
    
    if (valid && url) {
      setIsLoading(true);
      
      try {
        const response = await fetch('/api/scrape', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ url, includeCompetitive, includeAIAnalysis }),
        });

        const result: ApiResponse = await response.json();

        if (result.success && result.data) {
          console.log('Scraping successful:', result.data);
          if (onResults) {
            onResults(result.data);
          }
        } else {
          setError(result.error || 'Failed to scrape URL');
        }

        if (onSubmit) {
          onSubmit(url);
        }
      } catch (err) {
        setError('Network error. Please try again.');
        console.error('Scraping error:', err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUrl(value);
    setIsValid(validateURL(value));
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4">
      <div>
        <label htmlFor="url" className="block text-sm font-medium text-black mb-1">
          URL to Audit
        </label>
        <input
          type="url"
          id="url"
          value={url}
          onChange={handleChange}
          placeholder="https://example.com"
          disabled={isLoading}
          className={`w-full px-3 py-2 text-black border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed ${
            !isValid ? 'border-red-500' : 'border-gray-300'
          }`}
          required
        />
        {!isValid && (
          <p className="mt-1 text-sm text-red-600">
            Please enter a valid URL
          </p>
        )}
        {error && (
          <p className="mt-1 text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center">
          <input
            type="checkbox"
            id="competitive"
            checked={includeCompetitive}
            onChange={(e) => {
              setIncludeCompetitive(e.target.checked);
              if (!e.target.checked) {
                setIncludeAIAnalysis(false);
              }
            }}
            disabled={isLoading}
            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <label htmlFor="competitive" className="ml-2 text-sm text-black">
            Include competitive research (SerpAPI)
          </label>
        </div>
        
        <div className="flex items-center">
          <input
            type="checkbox"
            id="ai-analysis"
            checked={includeAIAnalysis}
            onChange={(e) => setIncludeAIAnalysis(e.target.checked)}
            disabled={isLoading || !includeCompetitive}
            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
          />
          <label htmlFor="ai-analysis" className="ml-2 text-sm text-black">
            Include B2B messaging analysis (OpenAI GPT-4)
          </label>
        </div>
        
        {includeAIAnalysis && (
          <p className="text-xs text-black opacity-70 pl-6">
            Requires competitive research to provide context for AI analysis
          </p>
        )}
      </div>
      
      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? 'Analyzing...' : 'Start Audit'}
      </Button>
    </form>
  );
};