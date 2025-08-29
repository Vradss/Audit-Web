'use client';

import React from 'react';
import { ScrapedData } from '@/types/api';

interface ResultsDisplayProps {
  data: ScrapedData;
}

const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-[#FFBE16]'; // Excellent - Brand Yellow
  if (score >= 60) return 'text-black'; // Good - Brand Black  
  if (score >= 40) return 'text-gray-600'; // Fair - Gray
  return 'text-red-600'; // Poor - Red for alerts
};

// Removed unused getScoreBackground function

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ data }) => {
  const { heroElements, competitiveData, b2bAnalysis } = data;

  return (
    <div className="w-full max-w-7xl mx-auto bg-white border-2 border-black rounded-lg shadow-lg p-6 mt-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-black mb-2">
          {b2bAnalysis ? 'B2B Messaging Analysis' : 'Hero Section Analysis'}
        </h2>
        <p className="text-black opacity-80">
          {b2bAnalysis ? 'Comprehensive B2B messaging audit with competitive context' : 'Focused extraction of key hero section elements'}
        </p>
        <div className="mt-4 bg-gray-50 border border-black p-4 rounded-md">
          <p><strong>URL:</strong> <a href={data.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{data.url}</a></p>
          <p><strong>Title:</strong> {data.title || 'No title found'}</p>
          <p><strong>Analyzed:</strong> {data.timestamp}</p>
          {competitiveData && (
            <p><strong>Search Query:</strong> &quot;{competitiveData.searchQuery}&quot;</p>
          )}
        </div>
      </div>
      
      {/* B2B Analysis Scores */}
      {b2bAnalysis && (
        <div className="mb-8 bg-[#FFBE16] bg-opacity-10 border-2 border-[#FFBE16] p-6 rounded-lg">
          <h3 className="text-xl font-bold text-black mb-4">📊 B2B Messaging Scores</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
            <div className="text-center">
              <div className={`text-3xl font-bold ${getScoreColor(b2bAnalysis.clarity.score)}`}>
                {b2bAnalysis.clarity.score}
              </div>
              <div className="text-sm text-black opacity-80 mt-1">Clarity</div>
            </div>
            <div className="text-center">
              <div className={`text-3xl font-bold ${getScoreColor(b2bAnalysis.positioning.score)}`}>
                {b2bAnalysis.positioning.score}
              </div>
              <div className="text-sm text-black opacity-80 mt-1">Positioning</div>
            </div>
            <div className="text-center">
              <div className={`text-3xl font-bold ${getScoreColor(b2bAnalysis.messaging.score)}`}>
                {b2bAnalysis.messaging.score}
              </div>
              <div className="text-sm text-black opacity-80 mt-1">Messaging</div>
            </div>
            <div className="text-center">
              <div className={`text-3xl font-bold ${getScoreColor(b2bAnalysis.cta.score)}`}>
                {b2bAnalysis.cta.score}
              </div>
              <div className="text-sm text-black opacity-80 mt-1">CTA</div>
            </div>
            <div className="text-center">
              <div className={`text-3xl font-bold ${getScoreColor(b2bAnalysis.competitiveContext.score)}`}>
                {b2bAnalysis.competitiveContext.score}
              </div>
              <div className="text-sm text-black opacity-80 mt-1">Competitive</div>
            </div>
            <div className="text-center">
              <div className={`text-4xl font-bold ${getScoreColor(b2bAnalysis.overallScore)}`}>
                {b2bAnalysis.overallScore}
              </div>
              <div className="text-sm text-black opacity-80 mt-1">Overall</div>
            </div>
          </div>
          
          {/* Key Insights */}
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-semibold mb-2">Key Insights:</h4>
              <ul className="space-y-1">
                <li className="text-gray-900 dark:text-gray-100"><strong>Target:</strong> {b2bAnalysis.positioning.targetAudience || 'Not clearly defined'}</li>
                <li className="text-gray-900 dark:text-gray-100"><strong>Tone:</strong> {b2bAnalysis.messaging.tone}</li>
                <li className="text-gray-900 dark:text-gray-100"><strong>Uniqueness:</strong> {b2bAnalysis.competitiveContext.uniqueness}</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Quality Indicators:</h4>
              <ul className="space-y-1">
                <li className="text-gray-900 dark:text-gray-100"><strong>Jargon Level:</strong> {b2bAnalysis.messaging.jargonLevel}</li>
                <li className="text-gray-900 dark:text-gray-100"><strong>Emotional Appeal:</strong> {b2bAnalysis.messaging.emotionalAppeal}</li>
                <li className="text-gray-900 dark:text-gray-100"><strong>CTA Effectiveness:</strong> {b2bAnalysis.cta.effectiveness}</li>
              </ul>
            </div>
          </div>
        </div>
      )}
      
      {/* Recommendations */}
      {b2bAnalysis && b2bAnalysis.recommendations.length > 0 && (
        <div className="mb-8">
          <h3 className="text-xl font-bold text-black mb-4">🎯 Priority Recommendations</h3>
          <div className="space-y-3">
            {b2bAnalysis.recommendations
              .sort((a, b) => {
                const priorityOrder = { high: 0, medium: 1, low: 2 };
                return priorityOrder[a.priority] - priorityOrder[b.priority];
              })
              .slice(0, 5)
              .map((rec, index) => (
              <div key={index} className={`p-4 rounded-lg border-2 ${
                rec.priority === 'high' ? 'bg-red-50 border-red-500' :
                rec.priority === 'medium' ? 'bg-[#FFBE16] bg-opacity-20 border-[#FFBE16]' :
                'bg-gray-50 border-black'
              }`}>
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold">{rec.issue}</h4>
                  <div className="flex gap-2">
                    <span className={`px-2 py-1 text-xs rounded capitalize ${
                      rec.priority === 'high' ? 'bg-red-500 text-white' :
                      rec.priority === 'medium' ? 'bg-[#FFBE16] text-black' :
                      'bg-black text-white'
                    }`}>
                      {rec.priority}
                    </span>
                    <span className="px-2 py-1 text-xs bg-black text-white rounded">{rec.category}</span>
                  </div>
                </div>
                <p className="text-sm mb-2"><strong>Recommendation:</strong> {rec.recommendation}</p>
                <p className="text-sm text-gray-600"><strong>Expected Impact:</strong> {rec.impact}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div className="space-y-8">
        {/* Hero Elements Display */}
        <div className="border-2 border-black rounded-lg p-6 bg-white">
          <h3 className="text-xl font-bold text-black mb-4">🎯 Hero Section Elements</h3>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* H1 Principal */}
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">H1 Principal</h4>
              {heroElements.h1 ? (
                <div className="bg-white p-4 rounded border">
                  <p className="font-medium text-gray-900 mb-2">&quot;{heroElements.h1.text}&quot;</p>
                  <div className="flex gap-2 text-xs">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded">{heroElements.h1.element}</span>
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded">{heroElements.h1.selector}</span>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 italic">No H1 found</p>
              )}
            </div>

            {/* H2/Subtítulo */}
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">H2/Subtítulo</h4>
              {heroElements.h2 ? (
                <div className="bg-white p-4 rounded border">
                  <p className="text-gray-900 mb-2">&quot;{heroElements.h2.text}&quot;</p>
                  <div className="flex gap-2 text-xs">
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded">{heroElements.h2.element}</span>
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded">{heroElements.h2.selector}</span>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 italic">No subtitle found</p>
              )}
            </div>

            {/* Párrafo Descriptivo */}
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">Párrafo Descriptivo</h4>
              {heroElements.description ? (
                <div className="bg-white p-4 rounded border">
                  <p className="text-gray-700 mb-2">{heroElements.description.text.length > 200 ? heroElements.description.text.substring(0, 200) + '...' : heroElements.description.text}</p>
                  <div className="flex gap-2 text-xs">
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded">{heroElements.description.element}</span>
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded">{heroElements.description.text.length} chars</span>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 italic">No description found</p>
              )}
            </div>

            {/* CTA Primario */}
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">CTA Primario</h4>
              {heroElements.primaryCTA ? (
                <div className="bg-white p-4 rounded border">
                  <p className="font-medium text-gray-900 mb-2">&quot;{heroElements.primaryCTA.text}&quot;</p>
                  {heroElements.primaryCTA.href && (
                    <p className="text-blue-600 text-sm mb-2">{heroElements.primaryCTA.href}</p>
                  )}
                  <div className="flex gap-2 text-xs">
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded">{heroElements.primaryCTA.intent}</span>
                    <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded">{heroElements.primaryCTA.element}</span>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 italic">No primary CTA found</p>
              )}
            </div>
          </div>
        </div>

        {/* Social Proof Elements */}
        {heroElements.socialProof.length > 0 && (
          <div className="border-2 border-[#FFBE16] rounded-lg p-6 bg-[#FFBE16] bg-opacity-10">
            <h3 className="text-xl font-bold text-black mb-4">⭐ Elementos de Prueba Social en Hero</h3>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {heroElements.socialProof.map((element, index) => (
                <div key={index} className="bg-white p-4 rounded border">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-1 text-xs rounded ${
                      element.type === 'logo' ? 'bg-blue-100 text-blue-800' :
                      element.type === 'statistic' ? 'bg-green-100 text-green-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {element.type}
                    </span>
                  </div>
                  
                  {element.type === 'logo' && (
                    <div>
                      <p className="text-sm font-medium">{element.text}</p>
                      {element.src && (
                        <p className="text-xs text-gray-500 mt-1">{element.src}</p>
                      )}
                    </div>
                  )}
                  
                  {element.type === 'statistic' && (
                    <div>
                      <p className="text-xl font-bold text-blue-600">{element.value}</p>
                      <p className="text-sm text-gray-700">{element.metric}</p>
                    </div>
                  )}
                  
                  {element.type === 'testimonial' && (
                    <div>
                      <p className="text-sm text-gray-700 mb-1">{element.text.substring(0, 100)}...</p>
                      {element.author && (
                        <p className="text-xs text-gray-500">- {element.author}</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Competitive Context */}
        {competitiveData && (
          <div className="border border-gray-200 rounded-lg p-6 bg-gray-50">
            <h3 className="text-xl font-bold text-gray-900 mb-4">🔍 Competitive Context</h3>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">
                <strong>Search Query:</strong> &quot;{competitiveData.searchQuery}&quot;
              </p>
              <p className="text-sm text-gray-600">
                <strong>Total Results:</strong> {competitiveData.totalResults.toLocaleString()}
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">Top Competitors ({competitiveData.competitors.length})</h4>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {competitiveData.competitors.slice(0, 5).map((comp, index) => (
                    <div key={index} className="bg-white p-3 rounded border">
                      <div className="flex items-start justify-between mb-1">
                        <h5 className="font-medium text-sm text-blue-600 truncate">{comp.title}</h5>
                        <span className="text-xs text-gray-500 ml-2">#{comp.position}</span>
                      </div>
                      <p className="text-xs text-gray-600 mb-1">{comp.domain}</p>
                      <p className="text-xs text-gray-500">{comp.snippet.substring(0, 100)}...</p>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">Related Searches</h4>
                <div className="space-y-1">
                  {competitiveData.relatedSearches.map((search, index) => (
                    <div key={index} className="bg-white p-2 rounded border text-sm">
                      {search}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};