'use client';

import { useState } from 'react';
import { URLForm } from "@/components/forms/URLForm";
import { ResultsDisplay } from "@/components/ui/ResultsDisplay";
import { ScrapedData } from "@/types/api";

export default function Home() {
  const [results, setResults] = useState<ScrapedData | null>(null);

  const handleResults = (data: ScrapedData) => {
    setResults(data);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-black mb-4">
            B2B Messaging Audit Tool
          </h1>
          <p className="text-xl text-black mb-8">
            Analyze hero section elements with competitive research and AI-powered B2B messaging insights.
          </p>
          
          <div className="flex justify-center">
            <URLForm onResults={handleResults} />
          </div>
        </div>
        
        {results && <ResultsDisplay data={results} />}
      </div>
    </div>
  );
}
