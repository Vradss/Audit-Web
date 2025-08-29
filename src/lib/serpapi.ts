import { CompetitiveData } from '@/types/api';

export class SerpAPIService {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async searchCompetitors(query: string, options: {
    gl?: string; // geolocation
    hl?: string; // language
    num?: number; // number of results
  } = {}): Promise<CompetitiveData> {
    const { getJson } = await import('serpapi');
    
    try {
      const searchParams = {
        q: query,
        api_key: this.apiKey,
        engine: 'google',
        gl: options.gl || 'us',
        hl: options.hl || 'en',
        num: options.num || 10
      };

      const response = await getJson(searchParams);
      
      const competitors = (response.organic_results || []).map((result: { title?: string; link?: string; snippet?: string }, index: number) => ({
        title: result.title || '',
        link: result.link || '',
        snippet: result.snippet || '',
        position: index + 1,
        domain: this.extractDomain(result.link || '')
      }));

      const relatedSearches = (response.related_searches || []).map((search: { query: string }) => search.query).slice(0, 5);

      return {
        searchQuery: query,
        competitors,
        relatedSearches,
        totalResults: response.search_information?.total_results || 0,
        searchedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('SerpAPI error:', error);
      throw new Error(`Failed to search competitors: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async searchIndustryTerms(industry: string, productType: string): Promise<CompetitiveData> {
    const queries = [
      `${industry} software solution`,
      `${productType} for ${industry}`,
      `best ${productType} ${industry}`,
      `${industry} ${productType} platform`
    ];

    // Use the first query as the main search
    const mainQuery = queries[0];
    return this.searchCompetitors(mainQuery, { num: 15 });
  }

  private extractDomain(url: string): string {
    try {
      const domain = new URL(url).hostname;
      return domain.replace('www.', '');
    } catch {
      return '';
    }
  }

  // Generate search query from hero elements
  static generateSearchQuery(heroElements: { h1?: { text: string }; h2?: { text: string }; description?: { text: string } }): string {
    const { h1, h2, description } = heroElements;
    
    // Extract key terms from hero content
    const h1Text = h1?.text || '';
    const h2Text = h2?.text || '';
    const descText = description?.text || '';
    
    const allText = `${h1Text} ${h2Text} ${descText}`.toLowerCase();
    
    // Extract potential product/industry terms
    const productTerms = this.extractProductTerms(allText);
    const industryTerms = this.extractIndustryTerms(allText);
    
    if (productTerms.length > 0 && industryTerms.length > 0) {
      return `${productTerms[0]} for ${industryTerms[0]}`;
    } else if (productTerms.length > 0) {
      return `${productTerms[0]} software solution`;
    } else {
      // Fallback to first meaningful words from H1
      const h1Words = h1Text.split(' ').slice(0, 3).join(' ');
      return `${h1Words} software`;
    }
  }

  private static extractProductTerms(text: string): string[] {
    const productKeywords = [
      'platform', 'software', 'tool', 'solution', 'system', 'app', 'service',
      'crm', 'erp', 'cms', 'api', 'saas', 'dashboard', 'analytics', 'automation',
      'management', 'tracking', 'monitoring', 'optimization'
    ];
    
    return productKeywords.filter(keyword => text.includes(keyword));
  }

  private static extractIndustryTerms(text: string): string[] {
    const industryKeywords = [
      'business', 'enterprise', 'startup', 'company', 'organization',
      'marketing', 'sales', 'hr', 'finance', 'accounting', 'project',
      'team', 'customer', 'client', 'e-commerce', 'retail', 'healthcare',
      'education', 'real estate', 'manufacturing', 'logistics'
    ];
    
    return industryKeywords.filter(keyword => text.includes(keyword));
  }
}