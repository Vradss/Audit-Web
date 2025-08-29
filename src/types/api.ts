// Hero Elements Structure
export interface HeroElements {
  // H1 principal - titular más grande y prominente
  h1: {
    text: string;
    selector: string;
    element: string;
  };
  
  // H2/Subtítulo - texto explicativo debajo del H1
  h2: {
    text: string;
    selector: string;
    element: string;
  } | null;
  
  // Párrafo descriptivo - primer párrafo visible
  description: {
    text: string;
    selector: string;
    element: string;
  } | null;
  
  // CTA primario - texto del botón principal
  primaryCTA: {
    text: string;
    href: string;
    intent: 'trial' | 'demo' | 'signup' | 'learn-more' | 'contact' | 'other';
    selector: string;
    element: string;
  } | null;
  
  // Elementos de prueba social en hero
  socialProof: Array<{
    type: 'logo' | 'statistic' | 'testimonial';
    text: string;
    value?: string; // Para estadísticas
    metric?: string; // Para estadísticas
    author?: string | null; // Para testimonios
    src?: string; // Para logos
    selector: string;
  }>;
  
  containerSelector: string;
}

// Competitive Research Data
export interface CompetitiveData {
  searchQuery: string;
  competitors: Array<{
    title: string;
    link: string;
    snippet: string;
    position: number;
    domain: string;
  }>;
  relatedSearches: string[];
  totalResults: number;
  searchedAt: string;
}

// B2B Messaging Analysis
export interface B2BMessagingAnalysis {
  clarity: {
    score: number; // 0-100
    issues: string[];
    recommendations: string[];
  };
  positioning: {
    score: number; // 0-100
    targetAudience: string | null;
    valueProposition: string | null;
    differentiation: string | null;
    competitiveAdvantage: string[];
  };
  messaging: {
    score: number; // 0-100
    tone: 'technical' | 'business' | 'casual' | 'mixed';
    jargonLevel: 'low' | 'medium' | 'high';
    emotionalAppeal: 'low' | 'medium' | 'high';
    urgency: 'low' | 'medium' | 'high';
  };
  cta: {
    score: number; // 0-100
    effectiveness: 'low' | 'medium' | 'high';
    actionability: 'low' | 'medium' | 'high';
    alignment: 'low' | 'medium' | 'high';
  };
  competitiveContext: {
    score: number; // 0-100
    uniqueness: 'low' | 'medium' | 'high';
    differentiationClarity: 'low' | 'medium' | 'high';
    marketPosition: string | null;
    competitiveAdvantages: string[];
    improvementAreas: string[];
  };
  overallScore: number; // 0-100
  recommendations: Array<{
    category: 'clarity' | 'positioning' | 'messaging' | 'cta' | 'competitive';
    priority: 'high' | 'medium' | 'low';
    issue: string;
    recommendation: string;
    impact: string;
  }>;
}

export interface ScrapedData {
  url: string;
  title: string;
  heroElements: HeroElements;
  competitiveData?: CompetitiveData;
  b2bAnalysis?: B2BMessagingAnalysis;
  timestamp: string;
}

export interface ApiResponse {
  success: boolean;
  data?: ScrapedData;
  error?: string;
}