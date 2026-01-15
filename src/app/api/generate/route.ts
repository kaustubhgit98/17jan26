import { NextResponse } from 'next/server';
import { detectMode, PIPELINES } from '@/lib/model-router';

async function callOpenRouter(model: string, messages: any[], retryWithAuto = false) {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.AI_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://metaprompt.ai",
        "X-Title": "MetaPrompt"
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        max_tokens: 4096,
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `API error: ${response.status}`);
    }

    const data = await response.json();
    if (!data.choices?.[0]?.message?.content) {
      throw new Error("Invalid response format from OpenRouter");
    }
    return data.choices[0].message.content;
  } catch (error) {
    if (retryWithAuto && model !== 'openrouter/auto') {
      console.warn(`Error with model ${model}, retrying with openrouter/auto:`, error);
      return callOpenRouter('openrouter/auto', messages, false);
    }
    throw error;
  }
}

function extractJson(content: string) {
  let cleaned = content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  cleaned = cleaned.replace(/^```json\s*/i, '').replace(/\s*```$/i, '');
  cleaned = cleaned.replace(/^```\s*/i, '').replace(/\s*```$/i, '');

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }
  
  return cleaned;
}

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    // 1. Detect Mode using the RAW prompt (so tags are detected)
    const mode = detectMode(prompt);
    const pipeline = PIPELINES[mode];
    
    // 2. Clean the prompt for the AI (remove [MODE: ...] tags)
    const cleanPrompt = prompt.replace(/\[MODE: \w+\]/i, '').trim();

    // 3. Prepare Base Prompt
    let finalSystemPrompt = pipeline.systemPrompt;
    let userPrompt = '';
    let isJsonExpected = true;

    if (cleanPrompt.startsWith('[ULTRA_MODE_QUESTIONS]')) {
      finalSystemPrompt = "You are a Senior Prompt Architect. Your task is to analyze the user's intent and identify exactly 2 or 3 critical questions that, once answered, will allow you to generate a perfect prompt. Return ONLY a valid JSON object. NO PREAMBLE. NO MARKDOWN. JSON format: { \"questions\": [\"Question 1?\", \"Question 2?\"] }";
      userPrompt = `Prompt to analyze: ${cleanPrompt.replace('[ULTRA_MODE_QUESTIONS]', '').trim()}`;
    } else if (cleanPrompt.startsWith('[ULTRA_MODE_FINAL]')) {
      finalSystemPrompt = "You are a Senior Prompt Architect. You are synthesizing multiple inputs into a single, high-performance meta-prompt optimized for the specific target model. Return ONLY a valid JSON object. NO PREAMBLE. NO MARKDOWN.";
      userPrompt = `${cleanPrompt}\n\nREQUIRED JSON FORMAT: { "isMetaPrompt": true, "confidence": 0.99, "reasons": ["Synthesized via interactive Ultra Mode analysis"], "riskLevel": "low", "enhancedPrompt": "THE FULL REFINED PROMPT" }`;
    } else {
      userPrompt = `Act as a professional prompt engineer. Analyze the following prompt and generate an optimized, high-performance version.
      
      IMPORTANT: Return ONLY a valid JSON object. NO PREAMBLE. NO MARKDOWN. 
      JSON format: { 
        "isMetaPrompt": boolean, 
        "confidence": number, 
        "reasons": ["Reason 1", "Reason 2"], 
        "riskLevel": "low" | "medium" | "high" | "critical",
        "enhancedPrompt": "The high-performance version of the prompt" 
      } 
      
      Prompt to process: ${cleanPrompt}`;
    }

    // 4. Execute Pipeline
    let result = '';
    try {
      // First model call
      result = await callOpenRouter(pipeline.models[0], [
        { role: "system", content: finalSystemPrompt },
        { role: "user", content: userPrompt }
      ], true);

      // If pipeline has second model for refinement
      if (pipeline.models.length > 1 && pipeline.refinementPrompt && !cleanPrompt.startsWith('[ULTRA_MODE_QUESTIONS]')) {
        let refinementUserPrompt = `${pipeline.refinementPrompt}\n\nContent to refine:\n${result}`;
        
        if (isJsonExpected) {
          refinementUserPrompt += "\n\nIMPORTANT: The content above is JSON. You MUST return ONLY a valid JSON object with the same structure, improving the 'enhancedPrompt' and 'reasons' fields where necessary.";
        }

        const refinedResult = await callOpenRouter(pipeline.models[1], [
          { role: "system", content: "You are a quality control agent. Your job is to improve the output of another AI while strictly adhering to the requested JSON format." },
          { role: "user", content: refinementUserPrompt }
        ], true).catch(err => {
          console.error("Refinement failed, using original result:", err);
          return result;
        });
        
        result = refinedResult;
      }
    } catch (pipelineError) {
      console.error("Pipeline failed even after retries:", pipelineError);
      result = await callOpenRouter("openrouter/auto", [
        { role: "system", content: "You are a helpful AI assistant." },
        { role: "user", content: userPrompt }
      ], false);
    }

    // 5. Clean up and parse response
    const content = extractJson(result);
    
    if (isJsonExpected) {
      try {
        JSON.parse(content);
        return NextResponse.json({ result: content });
      } catch (e) {
        console.error("Failed to parse AI response as JSON. Original result:", result);
        
        let fallbackObject;
        if (cleanPrompt.startsWith('[ULTRA_MODE_QUESTIONS]')) {
          fallbackObject = { questions: ["Could you clarify your main objective with this prompt?"] };
        } else {
          fallbackObject = {
            isMetaPrompt: false,
            confidence: 0.5,
            reasons: ["Result received but required manual formatting due to parsing issues"],
            riskLevel: "low",
            enhancedPrompt: result.length > 1000 ? result.substring(0, 1000) + "..." : result
          };
        }
        return NextResponse.json({ result: JSON.stringify(fallbackObject), isFallback: true });
      }
    }

    return NextResponse.json({ result: content });

  } catch (error) {
    console.error("Fatal API error:", error);
    return NextResponse.json({ 
      result: JSON.stringify({
        isMetaPrompt: false,
        confidence: 0,
        reasons: ["Analysis unavailable - System error"],
        riskLevel: "low",
        enhancedPrompt: "Could not generate enhanced prompt at this time. Please try a simpler request."
      }),
      error: error instanceof Error ? error.message : "Unknown error",
      isFatal: true 
    }, { status: 500 });
  }
}
