import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { url } = await req.json();
    console.log('Analyzing brand for URL:', url);

    if (!url) {
      throw new Error('URL is required');
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // Fetch the website content
    console.log('Fetching website content...');
    const websiteResponse = await fetch(url);
    const html = await websiteResponse.text();

    // Extract basic info from HTML
    const titleMatch = html.match(/<title>(.*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1] : 'Unknown Brand';

    // Use Gemini AI to analyze the brand
    console.log('Calling Gemini AI for brand analysis...');
    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: 'You are a brand analyst. Analyze websites and extract brand identity including colors, fonts, voice, and industry.'
          },
          {
            role: 'user',
            content: `Analyze this website and extract brand information. Return ONLY a JSON object with this exact structure (no other text):
{
  "colors": ["#HEX1", "#HEX2", "#HEX3", "#HEX4", "#HEX5"],
  "fonts": {
    "heading": "Font Name",
    "body": "Font Name"
  },
  "brandVoice": ["adjective1", "adjective2", "adjective3"],
  "industry": "industry name",
  "businessName": "${title}"
}

Website URL: ${url}
HTML snippet: ${html.substring(0, 2000)}`
          }
        ],
        temperature: 0.7,
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('AI API error:', aiResponse.status, errorText);
      throw new Error(`AI API returned ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    console.log('AI response received');

    const content = aiData.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('No content in AI response');
    }

    // Parse the JSON response
    let brandProfile;
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        brandProfile = JSON.parse(jsonMatch[0]);
      } else {
        brandProfile = JSON.parse(content);
      }
    } catch (parseError) {
      console.error('Failed to parse AI response:', content);
      // Fallback to default values
      brandProfile = {
        colors: ['#E5542E', '#1F6949', '#A6A6A6', '#000000', '#FFFFFF'],
        fonts: {
          heading: 'Inter',
          body: 'Inter'
        },
        brandVoice: ['Modern', 'Professional', 'Clean'],
        industry: 'General',
        businessName: title
      };
    }

    // Add the URL to the profile
    brandProfile.url = url;

    console.log('Brand analysis complete:', brandProfile);

    return new Response(
      JSON.stringify(brandProfile),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    );

  } catch (error) {
    console.error('Error in analyze-brand function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to analyze brand';
    const errorDetails = error instanceof Error ? error.toString() : String(error);
    
    return new Response(
      JSON.stringify({ 
        error: errorMessage,
        details: errorDetails
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
