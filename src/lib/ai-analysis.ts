import { HeroElements, CompetitiveData, B2BMessagingAnalysis } from '@/types/api';

export class AIAnalysisService {
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = 'gpt-4') {
    this.apiKey = apiKey;
    this.model = model;
  }

  async analyzeB2BMessaging(
    heroElements: HeroElements, 
    competitiveData: CompetitiveData,
    url: string
  ): Promise<B2BMessagingAnalysis> {
    const prompt = this.buildAnalysisPrompt(heroElements, competitiveData, url);
    
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'system',
              content: 'You are an expert B2B messaging strategist specializing in analyzing website copy for clarity, positioning, and competitive differentiation. You have deep knowledge of B2B marketing frameworks from experts like April Dunford, Anthony Pierri, and Emma Stratton.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.3,
          max_tokens: 2000
        })
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const analysisText = data.choices[0]?.message?.content;

      if (!analysisText) {
        throw new Error('No analysis content received from OpenAI');
      }

      return this.parseAnalysisResponse(analysisText);
    } catch (error) {
      console.error('AI Analysis error:', error);
      
      // Fallback to rule-based analysis if AI fails
      return this.fallbackAnalysis(heroElements, competitiveData);
    }
  }

  private buildAnalysisPrompt(
    heroElements: HeroElements, 
    competitiveData: CompetitiveData, 
    url: string
  ): string {
    const competitorSnippets = competitiveData.competitors
      .slice(0, 5)
      .map(comp => `- ${comp.title}: ${comp.snippet}`)
      .join('\n');

    return `
Analyze this B2B website's hero section messaging and provide a comprehensive assessment:

**WEBSITE:** ${url}
**H1:** ${heroElements.h1?.text || 'Not found'}
**H2/Subtitle:** ${heroElements.h2?.text || 'Not found'}  
**Description:** ${heroElements.description?.text || 'Not found'}
**Primary CTA:** ${heroElements.primaryCTA?.text || 'Not found'}

**COMPETITIVE CONTEXT:**
Search Query: "${competitiveData.searchQuery}"
Top Competitors:
${competitorSnippets}

**ANALYSIS REQUIRED:**
Analyze across 5 dimensions and return ONLY a valid JSON object with this exact structure:

{
  "clarity": {
    "score": [0-100],
    "issues": ["issue1", "issue2"],
    "recommendations": ["rec1", "rec2"]
  },
  "positioning": {
    "score": [0-100],
    "targetAudience": "audience or null",
    "valueProposition": "value prop or null",
    "differentiation": "differentiation or null",
    "competitiveAdvantage": ["advantage1", "advantage2"]
  },
  "messaging": {
    "score": [0-100],
    "tone": "technical|business|casual|mixed",
    "jargonLevel": "low|medium|high",
    "emotionalAppeal": "low|medium|high",
    "urgency": "low|medium|high"
  },
  "cta": {
    "score": [0-100],
    "effectiveness": "low|medium|high",
    "actionability": "low|medium|high", 
    "alignment": "low|medium|high"
  },
  "competitiveContext": {
    "score": [0-100],
    "uniqueness": "low|medium|high",
    "differentiationClarity": "low|medium|high",
    "marketPosition": "position or null",
    "competitiveAdvantages": ["adv1", "adv2"],
    "improvementAreas": ["area1", "area2"]
  },
  "overallScore": [0-100],
  "recommendations": [
    {
      "category": "clarity|positioning|messaging|cta|competitive",
      "priority": "high|medium|low",
      "issue": "description of issue",
      "recommendation": "specific recommendation",
      "impact": "expected impact"
    }
  ]
}

Focus on B2B best practices:
- Clear value proposition for business buyers
- Specific target audience identification
- Competitive differentiation
- Professional tone appropriate for decision makers
- Action-oriented CTAs that reduce friction
- Credibility and trust signals

Return ONLY the JSON object, no other text.`;
  }

  private parseAnalysisResponse(analysisText: string): B2BMessagingAnalysis {
    try {
      // Extract JSON from the response
      const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in analysis response');
      }

      const parsed = JSON.parse(jsonMatch[0]);
      
      // Validate required structure
      if (!parsed.clarity || !parsed.positioning || !parsed.messaging || 
          !parsed.cta || !parsed.competitiveContext || !parsed.recommendations) {
        throw new Error('Invalid analysis structure');
      }

      return parsed as B2BMessagingAnalysis;
    } catch (error) {
      console.error('Failed to parse AI analysis:', error);
      throw new Error('Failed to parse analysis response');
    }
  }

  private fallbackAnalysis(
    heroElements: HeroElements, 
    competitiveData: CompetitiveData
  ): B2BMessagingAnalysis {
    // Rule-based fallback analysis
    const h1Text = heroElements.h1?.text || '';
    const h2Text = heroElements.h2?.text || '';
    const descText = heroElements.description?.text || '';
    const ctaText = heroElements.primaryCTA?.text || '';

    const allText = `${h1Text} ${h2Text} ${descText}`.toLowerCase();
    
    // Basic scoring based on rules
    const clarityScore = this.calculateClarityScore(h1Text, descText);
    const positioningScore = this.calculatePositioningScore(allText);
    const messagingScore = this.calculateMessagingScore(allText);
    const ctaScore = this.calculateCTAScore(ctaText);
    const competitiveScore = this.calculateCompetitiveScore(allText, competitiveData);
    
    const overallScore = Math.round(
      (clarityScore + positioningScore + messagingScore + ctaScore + competitiveScore) / 5
    );

    return {
      clarity: {
        score: clarityScore,
        issues: clarityScore < 70 ? ['Headline may be unclear', 'Description lacks specificity'] : [],
        recommendations: ['Simplify language', 'Be more specific about benefits']
      },
      positioning: {
        score: positioningScore,
        targetAudience: this.extractTargetAudience(allText),
        valueProposition: h2Text || null,
        differentiation: null,
        competitiveAdvantage: []
      },
      messaging: {
        score: messagingScore,
        tone: this.analyzeTone(allText),
        jargonLevel: this.analyzeJargon(allText),
        emotionalAppeal: 'medium',
        urgency: 'low'
      },
      cta: {
        score: ctaScore,
        effectiveness: ctaScore > 70 ? 'high' : ctaScore > 40 ? 'medium' : 'low',
        actionability: 'medium',
        alignment: 'medium'
      },
      competitiveContext: {
        score: competitiveScore,
        uniqueness: 'medium',
        differentiationClarity: 'low',
        marketPosition: null,
        competitiveAdvantages: [],
        improvementAreas: ['Better differentiation needed', 'Clearer value proposition']
      },
      overallScore,
      recommendations: [
        {
          category: 'clarity',
          priority: 'high',
          issue: 'Messaging clarity needs improvement',
          recommendation: 'Simplify language and be more specific',
          impact: 'Better visitor understanding and conversion'
        }
      ]
    };
  }

  private calculateClarityScore(h1: string, desc: string): number {
    let score = 50; // base score
    
    if (h1 && h1.length > 10 && h1.length < 60) score += 20;
    if (desc && desc.length > 50 && desc.length < 200) score += 20;
    if (!this.hasJargon(h1)) score += 10;
    
    return Math.min(100, score);
  }

  private calculatePositioningScore(text: string): number {
    let score = 40;
    
    if (this.hasTargetAudience(text)) score += 30;
    if (this.hasBenefits(text)) score += 20;
    if (this.hasProblemSolution(text)) score += 10;
    
    return Math.min(100, score);
  }

  private calculateMessagingScore(text: string): number {
    let score = 50;
    
    if (!this.hasJargon(text)) score += 20;
    if (this.hasEmotionalWords(text)) score += 15;
    if (this.hasActionWords(text)) score += 15;
    
    return Math.min(100, score);
  }

  private calculateCTAScore(cta: string): number {
    if (!cta) return 20;
    
    let score = 40;
    if (this.hasActionWords(cta)) score += 30;
    if (cta.length < 20) score += 20;
    if (!cta.toLowerCase().includes('learn more')) score += 10;
    
    return Math.min(100, score);
  }

  private calculateCompetitiveScore(text: string, competitive: CompetitiveData): number {
    let score = 50;
    
    // Basic uniqueness check
    const commonPhrases = competitive.competitors
      .map(c => c.snippet.toLowerCase())
      .join(' ');
    
    if (!commonPhrases.includes(text.substring(0, 50))) score += 25;
    if (this.hasDifferentiation(text)) score += 25;
    
    return Math.min(100, score);
  }

  // Helper methods for rule-based analysis
  private hasJargon(text: string): boolean {
    const jargonWords = [
      'synergy', 'leverage', 'paradigm', 'ecosystem', 'seamless', 'robust',
      'enterprise-grade', 'next-generation', 'cutting-edge', 'innovative',
      'revolutionary', 'disruptive', 'transformative', 'scalable', 'agile'
    ];
    return jargonWords.some(word => text.toLowerCase().includes(word));
  }

  private hasTargetAudience(text: string): boolean {
    const audienceWords = ['for teams', 'for businesses', 'for companies', 'for enterprises', 'for startups'];
    return audienceWords.some(phrase => text.toLowerCase().includes(phrase));
  }

  private hasBenefits(text: string): boolean {
    const benefitWords = ['save', 'reduce', 'increase', 'improve', 'boost', 'optimize'];
    return benefitWords.some(word => text.toLowerCase().includes(word));
  }

  private hasProblemSolution(text: string): boolean {
    const problemWords = ['problem', 'challenge', 'difficulty', 'struggle', 'pain'];
    const solutionWords = ['solution', 'solve', 'fix', 'resolve', 'address'];
    return problemWords.some(word => text.toLowerCase().includes(word)) &&
           solutionWords.some(word => text.toLowerCase().includes(word));
  }

  private hasEmotionalWords(text: string): boolean {
    const emotionalWords = ['amazing', 'incredible', 'powerful', 'easy', 'simple', 'fast', 'quick'];
    return emotionalWords.some(word => text.toLowerCase().includes(word));
  }

  private hasActionWords(text: string): boolean {
    const actionWords = ['get', 'start', 'try', 'discover', 'create', 'build', 'achieve'];
    return actionWords.some(word => text.toLowerCase().includes(word));
  }

  private hasDifferentiation(text: string): boolean {
    const diffWords = ['only', 'first', 'unique', 'unlike', 'different', 'exclusive'];
    return diffWords.some(word => text.toLowerCase().includes(word));
  }

  private extractTargetAudience(text: string): string | null {
    const patterns = [
      /for (teams|companies|businesses|startups|enterprises)/i,
      /(small business|enterprise|startup|saas|b2b|b2c)/i
    ];
    
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) return match[0];
    }
    return null;
  }

  private analyzeTone(text: string): 'technical' | 'business' | 'casual' | 'mixed' {
    const technicalWords = ['api', 'platform', 'system', 'integration', 'dashboard', 'analytics'];
    const businessWords = ['roi', 'revenue', 'growth', 'efficiency', 'productivity', 'results'];
    const casualWords = ['easy', 'simple', 'fun', 'love', 'awesome', 'great'];
    
    const techCount = technicalWords.filter(word => text.toLowerCase().includes(word)).length;
    const bizCount = businessWords.filter(word => text.toLowerCase().includes(word)).length;
    const casualCount = casualWords.filter(word => text.toLowerCase().includes(word)).length;
    
    if (techCount > bizCount && techCount > casualCount) return 'technical';
    if (bizCount > casualCount) return 'business';
    if (casualCount > 0) return 'casual';
    return 'mixed';
  }

  private analyzeJargon(text: string): 'low' | 'medium' | 'high' {
    const jargonCount = this.countJargonWords(text);
    const wordCount = text.split(' ').length;
    const ratio = jargonCount / wordCount;
    
    if (ratio > 0.1) return 'high';
    if (ratio > 0.05) return 'medium';
    return 'low';
  }

  private countJargonWords(text: string): number {
    const jargonWords = [
      'synergy', 'leverage', 'paradigm', 'ecosystem', 'seamless', 'robust',
      'enterprise-grade', 'next-generation', 'cutting-edge', 'innovative',
      'revolutionary', 'disruptive', 'transformative', 'scalable', 'agile',
      'optimize', 'streamline', 'enhance', 'empower', 'enable', 'facilitate'
    ];
    
    return jargonWords.filter(word => text.toLowerCase().includes(word)).length;
  }
}