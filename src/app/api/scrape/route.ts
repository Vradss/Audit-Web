import { NextRequest, NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import { ScrapedData, ApiResponse, HeroElements } from '@/types/api';
import { SerpAPIService } from '@/lib/serpapi';
import { AIAnalysisService } from '@/lib/ai-analysis';

export async function POST(request: NextRequest) {
  try {
    const { url, includeCompetitive = false, includeAIAnalysis = false } = await request.json();

    if (!url) {
      return NextResponse.json(
        { success: false, error: 'URL is required' } as ApiResponse,
        { status: 400 }
      );
    }

    // Validate URL format
    let validUrl: URL;
    try {
      validUrl = new URL(url);
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid URL format' } as ApiResponse,
        { status: 400 }
      );
    }

    // Fetch the webpage
    const response = await fetch(validUrl.toString(), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WebAuditBot/1.0)',
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Failed to fetch webpage: ${response.status} ${response.statusText}` 
        } as ApiResponse,
        { status: response.status }
      );
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // HERO SECTION ANALYSIS EXTRACTION
    
    // Utility functions for hero messaging analysis
    const analyzeCTAIntent = (text: string): 'trial' | 'demo' | 'signup' | 'learn-more' | 'contact' | 'other' => {
      const lowerText = text.toLowerCase();
      if (lowerText.includes('trial') || lowerText.includes('try')) return 'trial';
      if (lowerText.includes('demo') || lowerText.includes('book')) return 'demo';
      if (lowerText.includes('sign up') || lowerText.includes('register') || lowerText.includes('get started')) return 'signup';
      if (lowerText.includes('learn') || lowerText.includes('discover') || lowerText.includes('explore')) return 'learn-more';
      if (lowerText.includes('contact') || lowerText.includes('talk') || lowerText.includes('call')) return 'contact';
      return 'other';
    };

    // Hero Section Identification
    const identifyHeroSection = () => {
      const heroSelectors = [
        'section.hero, .hero-section, .hero, #hero',
        'header.hero, header[class*="hero"]',
        'main > section:first-child, main > div:first-child',
        '.banner, .jumbotron, .intro'
      ];

      for (const selector of heroSelectors) {
        const element = $(selector).first();
        if (element.length > 0) return element;
      }
      
      // Fallback: take first section with h1
      const h1Section = $('h1').first().closest('section, div[class*="section"], header');
      return h1Section.length > 0 ? h1Section : $('body').first();
    };

    const heroSection = identifyHeroSection();

    // HERO ELEMENTS EXTRACTION
    const extractHeroElements = () => {
      const container = heroSection;
      
      // Extract H1 principal
      const h1Element = container.find('h1').first();
      const h1 = h1Element.length > 0 ? {
        text: h1Element.text().trim(),
        selector: 'h1',
        element: h1Element.prop('tagName')?.toLowerCase() || 'h1'
      } : {
        text: $('h1').first().text().trim(),
        selector: 'h1', 
        element: 'h1'
      };
      
      // Extract H2/Subtítulo
      const h2Selectors = ['h2', 'h3', '.subtitle', '.subheading', 'p.lead'];
      let h2 = null;
      for (const selector of h2Selectors) {
        const element = container.find(selector).first();
        if (element.length > 0 && element.text().trim().length < 300) {
          h2 = {
            text: element.text().trim(),
            selector,
            element: element.prop('tagName')?.toLowerCase() || selector
          };
          break;
        }
      }

      // Extract párrafo descriptivo - improved detection
      let description = null;
      
      // Try multiple selectors for paragraph detection
      const paragraphSelectors = [
        'p:not(.lead):not([class*="subtitle"]):not([class*="subheading"])',
        'div[class*="description"]:not(h1):not(h2):not(h3)',
        'div[class*="subtitle"]:not(h1):not(h2):not(h3)',
        '.hero-description, .hero-subtitle, .hero-text',
        'p.subtitle, p.subheading, p.description',
        'div:has(> p):not(h1):not(h2):not(h3) p:first',
        'p' // Fallback to any paragraph
      ];
      
      for (const selector of paragraphSelectors) {
        const elements = container.find(selector);
        for (let i = 0; i < elements.length; i++) {
          const element = $(elements[i]);
          const text = element.text().trim();
          
          // Skip if text is too short, is a heading, or is a button/link
          if (text.length < 10 || 
              element.is('h1, h2, h3, h4, h5, h6') ||
              element.is('a, button') ||
              element.closest('a, button').length > 0) {
            continue;
          }
          
          // Skip if it's the same text as H1 or H2
          if (h1.text && text === h1.text) continue;
          if (h2?.text && text === h2.text) continue;
          
          // Found a valid description
          description = {
            text: text,
            selector: selector,
            element: element.prop('tagName')?.toLowerCase() || 'p'
          };
          break;
        }
        if (description) break;
      }

      // Extract CTA primario
      const ctaSelectors = ['a.cta', '.cta a', 'a.btn', '.btn', 'button'];
      let primaryCTA = null;
      for (const selector of ctaSelectors) {
        const element = container.find(selector).first();
        if (element.length > 0) {
          const text = element.text().trim();
          primaryCTA = {
            text,
            href: element.attr('href') || '',
            intent: analyzeCTAIntent(text),
            selector,
            element: element.prop('tagName')?.toLowerCase() || 'a'
          };
          break;
        }
      }

      // Extract elementos de prueba social en hero
      const socialProofElements: Array<{
        type: 'logo' | 'statistic' | 'testimonial';
        text: string;
        value?: string;
        metric?: string;
        author?: string | null;
        src?: string;
        selector: string;
      }> = [];
      
      // Logos
      const logos = container.find('img[src*="logo"], .logo img, [class*="logo"] img').slice(0, 10);
      logos.each((_, img) => {
        const $img = $(img);
        socialProofElements.push({
          type: 'logo',
          text: $img.attr('alt') || $img.attr('title') || '',
          src: $img.attr('src') || '',
          selector: 'img'
        });
      });
      
      // Números/estadísticas
      const stats = container.find('.stat, .metric, .number, [class*="stat"], [class*="metric"]');
      stats.each((_, element) => {
        const $stat = $(element);
        const text = $stat.text().trim();
        const numberMatch = text.match(/(\d+[%+]?|\d+[km]?\+?)/);
        
        if (numberMatch) {
          socialProofElements.push({
            type: 'statistic',
            text: text,
            value: numberMatch[0],
            metric: text.replace(numberMatch[0], '').trim(),
            selector: 'stat'
          });
        }
      });
      
      // Testimonios cortos en hero
      const testimonials = container.find('.testimonial, .review, .quote');
      testimonials.each((_, element) => {
        const $testimonial = $(element);
        const text = $testimonial.find('p, .quote, .text').first().text().trim();
        const author = $testimonial.find('.author, .name, cite').first().text().trim();
        
        if (text && text.length < 200) { // Solo testimonios cortos en hero
          socialProofElements.push({
            type: 'testimonial',
            text: text,
            author: author || null,
            selector: 'testimonial'
          });
        }
      });

      return {
        h1,
        h2,
        description,
        primaryCTA,
        socialProof: socialProofElements,
        containerSelector: 'hero-section'
      };
    };




    // EXECUTE HERO ANALYSIS
    const heroElements = extractHeroElements();

    // Initialize base scraped data
    const scrapedData: ScrapedData = {
      url: validUrl.toString(),
      title: $('title').text().trim() || '',
      heroElements,
      timestamp: new Date().toISOString()
    };

    // STEP 2: COMPETITIVE RESEARCH (if requested)
    if (includeCompetitive) {
      try {
        const serpApiKey = process.env.SERPAPI_KEY;
        if (serpApiKey) {
          const serpApi = new SerpAPIService(serpApiKey);
          const searchQuery = SerpAPIService.generateSearchQuery({
            h1: heroElements.h1,
            h2: heroElements.h2 || undefined,
            description: heroElements.description || undefined
          });
          const competitiveData = await serpApi.searchCompetitors(searchQuery, { num: 10 });
          scrapedData.competitiveData = competitiveData;
        } else {
          console.warn('SERPAPI_KEY not found in environment variables');
        }
      } catch (error) {
        console.error('Competitive research failed:', error);
        // Continue without competitive data
      }
    }

    // STEP 3: B2B AI ANALYSIS (if requested)
    if (includeAIAnalysis && scrapedData.competitiveData) {
      try {
        const openaiApiKey = process.env.OPENAI_API_KEY;
        if (openaiApiKey) {
          const aiAnalysis = new AIAnalysisService(openaiApiKey);
          const b2bAnalysis = await aiAnalysis.analyzeB2BMessaging(
            heroElements, 
            scrapedData.competitiveData, 
            validUrl.toString()
          );
          scrapedData.b2bAnalysis = b2bAnalysis;
        } else {
          console.warn('OPENAI_API_KEY not found in environment variables');
        }
      } catch (error) {
        console.error('AI analysis failed:', error);
        // Continue without AI analysis
      }
    }

    return NextResponse.json({
      success: true,
      data: scrapedData,
    } as ApiResponse);

  } catch (error) {
    console.error('Scraping error:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      } as ApiResponse,
      { status: 500 }
    );
  }
}