import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { encodeBase64 } from 'https://deno.land/std@0.224.0/encoding/base64.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const PLACEHOLDERS: Record<string, string> = {
  top: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80', // clean white t-shirt
  bottom: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&auto=format&fit=crop&q=80', // classic blue jeans
  outerwear: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&auto=format&fit=crop&q=80', // stylish jacket
  shoes: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80', // brown leather boots
  accessory: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80', // classic black leather bag
}

Deno.serve(async (req) => {
  // Handle CORS Preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const geminiKey = Deno.env.get('GEMINI_API_KEY')
    if (!geminiKey) {
      throw new Error('GEMINI_API_KEY environment variable is not configured.')
    }

    // Determine config toggle for image generation
    // Default to true (mock mode) as requested by the user
    const MOCK_IMAGE_GEN = Deno.env.get('MOCK_IMAGE_GEN') !== 'false'

    // Parse the image file from request
    const contentType = req.headers.get('content-type') || ''
    let imageBase64 = ''
    let mimeType = 'image/jpeg'

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData()
      const file = formData.get('file') as File | null
      if (!file) {
        throw new Error('No file uploaded under form key "file"')
      }
      mimeType = file.type || 'image/jpeg'
      const bytes = new Uint8Array(await file.arrayBuffer())
      imageBase64 = encodeBase64(bytes)
    } else {
      // Fallback: Read raw request body as binary image data
      const bytes = new Uint8Array(await req.arrayBuffer())
      if (bytes.length === 0) {
        throw new Error('Empty request body. Please upload an image.')
      }
      imageBase64 = encodeBase64(bytes)
      // Detect mime-type from content-type header if possible
      if (contentType && contentType.startsWith('image/')) {
        mimeType = contentType
      }
    }

    const systemInstruction = `Analyze the clothing items in the uploaded image of a person.
Detect all visible clothing items and accessories. For each detected item, determine:
1. category: MUST be one of 'top', 'bottom', 'outerwear', 'shoes', or 'accessory' (match the database requirements).
2. color: A short description of the color (e.g. 'navy blue', 'olive green').
3. description: A pixel-accurate, highly descriptive visual breakdown of the item as it appears in the photo. Be extremely specific about the fit/cut (e.g. cropped, oversized, crewneck, v-neck, cargo), fabric texture and weave (e.g. chunky ribbed knit, washed denim, canvas, fleece, leather), exact patterns, graphics, text, logos, pockets, metallic details, zippers, and drawstrings. The description must contain meticulous visual details to reconstruct a visually identical item.
4. image_prompt: Construct this prompt EXACTLY using this template:
"A professional, minimalist flat-lay photograph of ONE SINGLE {color} {description}, perfectly centered on a seamless, off-white studio background. The perspective is STRICTLY a single, central overhead front view. The fabric texture is highly visible. This single item is the EXCLUSIVE and SOLE subject of the entire image. No duplicates, no split screens, no multiple angles."
Substitute the detected color and description into the template. Make sure to remove any brackets or placeholders.

Output a list of these items in JSON format matching the schema.`

    const geminiBody = {
      contents: [
        {
          parts: [
            { text: systemInstruction },
            {
              inlineData: {
                mimeType: mimeType,
                data: imageBase64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            items: {
              type: 'ARRAY',
              description: 'List of detected clothing items',
              items: {
                type: 'OBJECT',
                properties: {
                  category: {
                    type: 'STRING',
                    enum: ['top', 'bottom', 'outerwear', 'shoes', 'accessory'],
                    description: 'The closet category of this item',
                  },
                  color: {
                    type: 'STRING',
                    description: 'Color of the clothing item',
                  },
                  description: {
                    type: 'STRING',
                    description: 'Detailed description of the clothing item',
                  },
                  image_prompt: {
                    type: 'STRING',
                    description: 'Engineered flat-lay prompts matching the template instructions',
                  },
                },
                required: ['category', 'color', 'description', 'image_prompt'],
              },
            },
          },
          required: ['items'],
        },
      },
    }

    const models = ['gemini-flash-latest', 'gemini-flash-lite-latest']
    let detectedItems = []
    let lastError = null

    for (const model of models) {
      try {
        console.log(`Edge function attempting analysis with model: ${model}`)
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`

        const geminiRes = await fetch(geminiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(geminiBody),
        })

        if (!geminiRes.ok) {
          const errText = await geminiRes.text()
          throw new Error(`Gemini API returned error code ${geminiRes.status}: ${errText}`)
        }

        const geminiData = await geminiRes.json()
        const responseText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text
        if (!responseText) {
          throw new Error('Gemini API did not return structured output.')
        }

        const parsedJson = JSON.parse(responseText)
        detectedItems = parsedJson.items || []
        lastError = null // Clear any prior failures
        break // Succeeded! Exit the loop.
      } catch (err) {
        console.warn(`Edge function model candidate ${model} failed:`, err.message)
        lastError = err
      }
    }

    if (lastError && detectedItems.length === 0) {
      throw lastError
    }

    // 2. Image Generation Workflow (Mocked or Paid)
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const finalItems = []

    for (const item of detectedItems) {
      let imageUrl = ''

      if (MOCK_IMAGE_GEN) {
        // Generate a real image for free using Pollinations AI
        imageUrl = `https://image.pollinations.ai/p/${encodeURIComponent(item.image_prompt)}?width=500&height=500&nologo=true`
      } else {
        // =====================================================================
        // STUB: PAID IMAGE GENERATION WORKFLOW (e.g. Imagen 3 via Vertex AI)
        // =====================================================================
        /*
        try {
          // A. Define Vertex AI model URL or Google AI Studio Imagen API
          const project = Deno.env.get('GCP_PROJECT_ID');
          const location = Deno.env.get('GCP_LOCATION') || 'us-central1';
          const endpointUrl = `https://${location}-aiplatform.googleapis.com/v1/projects/${project}/locations/${location}/publishers/google/models/imagen-3.0-generate-002:predict`;

          // B. Obtain access token (e.g. using Deno GCP Auth library or Service Account key)
          const accessToken = Deno.env.get('VERTEX_AI_ACCESS_TOKEN');

          const response = await fetch(endpointUrl, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              instances: [{ prompt: item.image_prompt }],
              parameters: {
                sampleCount: 1,
                aspectRatio: '1:1',
                outputMimeType: 'image/jpeg',
              },
            }),
          });

          if (!response.ok) {
            throw new Error(`Imagen API error: ${await response.text()}`);
          }

          const responseJson = await response.json();
          const base64ImageBytes = responseJson.predictions?.[0]?.bytesBase64Encoded;
          if (!base64ImageBytes) {
            throw new Error('No image bytes returned from Imagen.');
          }

          // C. Decode base64 bytes to a Uint8Array buffer
          const imageBuffer = new Uint8Array(
            atob(base64ImageBytes).split('').map((char) => char.charCodeAt(0))
          );

          // D. Upload the generated flat-lay to Supabase Storage 'photos' bucket
          const randomId = crypto.randomUUID();
          const storagePath = `generated/${randomId}.jpg`;
          const { error: uploadError } = await supabase.storage
            .from('photos')
            .upload(storagePath, imageBuffer, {
              contentType: 'image/jpeg',
              upsert: true,
            });

          if (uploadError) throw uploadError;

          // E. Get the public URL of the uploaded flat-lay
          const { data: pubData } = supabase.storage
            .from('photos')
            .getPublicUrl(storagePath);
          imageUrl = pubData.publicUrl;

        } catch (genError) {
          console.error('Paid Image Gen API failed, falling back to placeholder:', genError);
          imageUrl = PLACEHOLDERS[item.category] || PLACEHOLDERS.top;
        }
        */
        
        // Boilerplate placeholder if non-mock mode token is not configured
        imageUrl = PLACEHOLDERS[item.category] || PLACEHOLDERS.top
      }

      finalItems.push({
        category: item.category,
        color: item.color,
        description: item.description,
        image_prompt: item.image_prompt,
        image_url: imageUrl,
      })
    }

    return new Response(JSON.stringify({ items: finalItems }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: String(error.message || error) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
