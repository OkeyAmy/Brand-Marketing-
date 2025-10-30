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
    const { brandProfile, campaignDescription } = await req.json();
    const GOOGLE_AI_API_KEY = Deno.env.get("GOOGLE_AI_API_KEY");

    if (!GOOGLE_AI_API_KEY) {
      throw new Error("GOOGLE_AI_API_KEY is not configured");
    }

    console.log('Generating campaigns for:', brandProfile.businessName);

    // Define 4 creative approaches
    const approaches = [
      {
        name: "Bold & Modern",
        style: "bold modern design with strong geometric shapes and high contrast"
      },
      {
        name: "Elegant & Minimal",
        style: "elegant minimalist design with subtle sophistication and clean lines"
      },
      {
        name: "Dynamic & Energetic",
        style: "dynamic energetic design with motion and vibrant energy"
      },
      {
        name: "Professional & Trust",
        style: "professional trustworthy design with credibility and reliability"
      }
    ];

    // Generate all 4 campaigns in parallel
    const campaigns = await Promise.all(
      approaches.map(async (approach, index) => {
        const colorPalette = brandProfile.colors.join(', ');
        const primaryPalette = brandProfile.colors.slice(0, 3).join(', ');
        const voiceTraits = brandProfile.brandVoice.join(', ');
        const headingFont = brandProfile.fonts?.heading || 'Inter';
        const bodyFont = brandProfile.fonts?.body || 'Inter';
        
        const prompt = `Create a professional marketing campaign visual with ${approach.style}.

Brand: ${brandProfile.businessName}
Industry: ${brandProfile.industry}
Brand Voice (MUST use this tone): ${voiceTraits}
Color Palette (MUST use ONLY these exact values): ${colorPalette}
Typography (MUST use ONLY these fonts): Heading: ${headingFont}; Body: ${bodyFont}
${campaignDescription ? `Campaign Focus: ${campaignDescription}` : 'General brand awareness campaign'}

STRICT DESIGN REQUIREMENTS (must follow exactly):
- Use ONLY the brand colors listed: ${colorPalette}. Do not introduce other colors.
- Prefer primary colors: ${primaryPalette} for key elements; use others sparingly for accents.
- Use EXACT fonts: Heading must be ${headingFont}; Body text must be ${bodyFont}. Do not substitute.
- ${approach.style}
- Include abstract brand elements or product mockup as appropriate.
- Marketing campaign style, suitable for social media ads.
- High quality, professional finish.
- 16:9 aspect ratio.
- Modern and eye-catching.
- Ensure text, logo areas, and key visuals harmonize with the specified palette and fonts.`;

        console.log(`Generating campaign ${index + 1}: ${approach.name}`);

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${GOOGLE_AI_API_KEY}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: prompt
              }]
            }],
            generationConfig: {
              temperature: 0.9,
              responseMimeType: "image/png"
            }
          })
        });

        if (!response.ok) {
          if (response.status === 429) {
            throw new Error("Rate limit exceeded. Please try again later.");
          }
          const errorText = await response.text();
          console.error(`Gemini API error for campaign ${index + 1}:`, response.status, errorText);
          throw new Error(`Failed to generate campaign ${index + 1}`);
        }

        const data = await response.json();
        const inlineData = data.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        
        if (!inlineData?.data) {
          throw new Error(`No image generated for campaign ${index + 1}`);
        }

        // Convert base64 to data URL
        const imageUrl = `data:${inlineData.mimeType};base64,${inlineData.data}`;

        if (!imageUrl) {
          throw new Error(`No image generated for campaign ${index + 1}`);
        }

        console.log(`Campaign ${index + 1} generated successfully`);

        return {
          id: index + 1,
          name: approach.name,
          imageUrl,
          description: campaignDescription || 'General brand awareness'
        };
      })
    );

    return new Response(
      JSON.stringify({ campaigns }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error in generate-campaigns function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
