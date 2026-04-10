import { GeminiAnalysis, ComplaintCategory, UrgencyLevel, Sentiment } from '../types';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent';

export async function analyzeComplaintWithGemini(complaintText: string): Promise<GeminiAnalysis> {
  try {
    const prompt = `You are an AI assistant for a student grievance system. Analyze the following conversation between a student and the AI. Extract all relevant details provided by the student (such as location, room, staff name, subject, time, etc.) and include them in the output JSON. If any important details are missing, indicate which ones are missing in a 'missingFields' array. Also, provide:
1. Category (one of: ACADEMIC, INFRASTRUCTURE, HOSTEL, TRANSPORT, CANTEEN, LIBRARY, SPORTS, OTHER)
2. Urgency level (one of: LOW, MEDIUM, HIGH, CRITICAL)
3. Sentiment (one of: POSITIVE, NEUTRAL, NEGATIVE, VERY_NEGATIVE)
4. A helpful, empathetic response to the student (2-3 sentences)
5. A brief summary (1 sentence)

Conversation:
"""
${complaintText}
"""

Respond in this exact JSON format:
{
  "category": "CATEGORY_HERE",
  "urgency": "URGENCY_HERE",
  "sentiment": "SENTIMENT_HERE",
  "aiResponse": "Your response here",
  "summary": "Summary here",
  "details": {
    "location": "...",
    "room": "...",
    "staffName": "...",
    "subject": "...",
    "time": "...",
    ... // include all other relevant fields found in the conversation
  },
  "missingFields": ["room", "staffName", ...] // list any important fields that are missing
}`;

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 500,
        }
      })
    });

    if (!response.ok) {
      throw new Error('Gemini API request failed');
    }

    const data = await response.json();
    const textResponse = data.candidates[0].content.parts[0].text;

    const jsonMatch = textResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse JSON from response');
    }

    const analysis = JSON.parse(jsonMatch[0]);

    return {
      category: analysis.category as ComplaintCategory,
      urgency: analysis.urgency as UrgencyLevel,
      sentiment: analysis.sentiment as Sentiment,
      aiResponse: analysis.aiResponse,
      summary: analysis.summary
    };
  } catch (error) {
    console.error('Gemini API error:', error);
    return fallbackAnalysis(complaintText);
  }
}

export async function generateChatbotResponse(message: string, context: string[]): Promise<string> {
  try {
    const conversationContext = context.length > 0
      ? `Conversation so far:\n${context.join('\n')}\n\n`
      : '';

    const prompt = `${conversationContext}You are a helpful assistant for a student grievance system. If the student has not provided all necessary details (such as location, room, staff name, subject, time, etc.), ask ONLY the next most important follow-up question needed to file the complaint. Do NOT explain, summarize, or add extra context—just ask the question. If all details are present, acknowledge the issue and let them know it will be addressed.`;

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 200,
        }
      })
    });

    if (!response.ok) {
      throw new Error('Gemini API request failed');
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
  } catch (error) {
    console.error('Gemini chat error:', error);
    return "I understand your concern. Could you please provide more details about the issue you're facing?";
  }
}

function fallbackAnalysis(text: string): GeminiAnalysis {
  const lowerText = text.toLowerCase();

  let category: ComplaintCategory = 'OTHER';
  if (lowerText.includes('class') || lowerText.includes('exam') || lowerText.includes('marks') || lowerText.includes('teacher')) {
    category = 'ACADEMIC';
  } else if (lowerText.includes('building') || lowerText.includes('classroom') || lowerText.includes('wifi')) {
    category = 'INFRASTRUCTURE';
  } else if (lowerText.includes('hostel') || lowerText.includes('room') || lowerText.includes('mess')) {
    category = 'HOSTEL';
  } else if (lowerText.includes('bus') || lowerText.includes('transport')) {
    category = 'TRANSPORT';
  } else if (lowerText.includes('canteen') || lowerText.includes('food')) {
    category = 'CANTEEN';
  } else if (lowerText.includes('library') || lowerText.includes('book')) {
    category = 'LIBRARY';
  } else if (lowerText.includes('sports') || lowerText.includes('gym')) {
    category = 'SPORTS';
  }

  const urgentWords = ['urgent', 'emergency', 'immediate', 'critical', 'asap'];
  const urgency: UrgencyLevel = urgentWords.some(word => lowerText.includes(word)) ? 'HIGH' : 'MEDIUM';

  const negativeWords = ['terrible', 'awful', 'worst', 'hate', 'disgusting'];
  const sentiment: Sentiment = negativeWords.some(word => lowerText.includes(word)) ? 'VERY_NEGATIVE' : 'NEGATIVE';

  return {
    category,
    urgency,
    sentiment,
    aiResponse: "Thank you for bringing this to our attention. We've received your grievance and will assign it to the appropriate staff member for resolution.",
    summary: text.slice(0, 100) + (text.length > 100 ? '...' : '')
  };
}
