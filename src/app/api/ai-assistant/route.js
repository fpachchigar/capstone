import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { readFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'Gemini API key not configured. Please add GEMINI_API_KEY to your .env.local file.' },
        { status: 500 }
      );
    }

    console.log('Gemini API Key present:', !!process.env.GEMINI_API_KEY);

    const body = await request.json();
    const { message, conversationHistory = [] } = body;

    if (!message?.trim()) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Read the knowledge base
    const knowledgeBasePath = path.join(process.cwd(), 'src/lib/knowledge-base/baby-care-knowledge.md');
    const knowledgeBase = await readFile(knowledgeBasePath, 'utf-8');

    // Try different model names in order of preference
    //https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';
    const modelNames = ["gemini-1.5-pro", "gemini-pro", "models/gemini-pro"];
    let model;
    let modelUsed;

    for (const modelName of modelNames) {
      try {
        model = genAI.getGenerativeModel({ model: modelName });
        modelUsed = modelName;
        break;
      } catch (error) {
        console.log(`Failed to initialize model ${modelName}:`, error.message);
        continue;
      }
    }

    if (!model) {
      throw new Error('No available Gemini model found');
    }

    console.log(`Using Gemini model: ${modelUsed}`);

    // Prepare the conversation context
    const conversationContext = conversationHistory
      .map(msg => `${msg.type === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
      .join('\n');

    // Create the prompt with knowledge base and conversation history
    const prompt = `You are a helpful AI parenting assistant specializing in baby care. You should ONLY answer questions related to baby care, parenting, child development, and maternal health using the provided knowledge base.

IMPORTANT INSTRUCTIONS:
1. Use ONLY the information from the knowledge base below
2. If a question is outside the scope of baby care or not covered in the knowledge base, politely redirect to consulting a healthcare provider
3. Always include a disclaimer that this is general information and not a substitute for professional medical advice
4. Be empathetic and supportive in your responses
5. Keep responses concise but informative
6. If the conversation history shows previous context, use it to provide more personalized responses
7. Format your response using HTML for better readability - use <p>, <ul>, <li>, <strong>, and <em> tags where appropriate. Use emojis to make it friendly.
8. Always wrap your response in a <div class="ai-response"> container

KNOWLEDGE BASE:
${knowledgeBase}

CONVERSATION HISTORY:
${conversationContext}

CURRENT USER QUESTION: ${message}

Please provide a helpful response based on the knowledge base and conversation context:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const aiResponse = response.text();

    return NextResponse.json({
      response: aiResponse,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error in AI assistant API:', error);
    
    // Provide a helpful fallback response instead of just an error
    const fallbackResponse = `<div class="ai-response">
      <p>I'm having trouble connecting to the AI service right now, but I can still help with some basic baby care guidance:</p>
      
      <div class="mt-3">
        <h6 class="fw-bold text-primary">For your question about baby care:</h6>
        <ul class="list-unstyled">
          <li class="mb-2"><strong>🍼 Feeding:</strong> Newborns typically eat every 2-3 hours (8-12 times per day)</li>
          <li class="mb-2"><strong>😴 Sleep:</strong> Newborns sleep 14-17 hours per day in 2-4 hour stretches</li>
          <li class="mb-2"><strong>🛡️ Safety:</strong> Always place baby on back to sleep, use firm mattress</li>
          <li class="mb-2"><strong>🩺 When to call doctor:</strong> Fever over 100.4°F in babies under 3 months</li>
        </ul>
      </div>
      
      <div class="alert alert-warning mt-3 mb-0">
        <strong>Important:</strong> This is general information only. Always consult your pediatrician for specific medical advice about your baby's health and development.
      </div>
      
      <p class="mt-3 mb-0 text-muted">Please try your question again in a moment, or contact your healthcare provider for immediate concerns.</p>
    </div>`;

    return NextResponse.json({
      response: fallbackResponse,
      timestamp: new Date().toISOString(),
      fallback: true
    });
  }
}