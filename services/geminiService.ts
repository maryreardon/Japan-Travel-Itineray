
import { GoogleGenAI } from "@google/genai";

if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. Using a placeholder.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "YOUR_API_KEY_HERE" });

export interface ItineraryParams {
  destination: string;
  duration: number;
  interests: string[];
}

export const generateItinerary = async ({ destination, duration, interests }: ItineraryParams): Promise<string> => {
  const interestsString = interests.join(', ');
  
  const prompt = `
    You are an expert Japan travel planner. Your tone should be friendly, exciting, and helpful.
    Create a detailed, day-by-day travel itinerary for a trip to ${destination}, Japan for ${duration} days.
    The traveler is interested in: ${interestsString}.

    Please format the output as a clean, easy-to-read Markdown document.

    For each day, you MUST include:
    1.  A clear heading (e.g., "### Day 1: Arrival in Tokyo & Shinjuku Adventures"). The heading level should be 3 (###).
    2.  A brief, engaging summary of the day's theme or main activities.
    3.  A bulleted list of suggested activities with short, enticing descriptions. Use '*' for bullets.
    4.  Use bold text (**) to highlight key places, activities, or food recommendations.
    5.  Recommendations for meals (Breakfast, Lunch, Dinner), suggesting specific types of local cuisine that match the area.

    Ensure the itinerary is logical, geographically sensible (minimizing travel time between locations), and inspiring.
    End the entire itinerary with a friendly "Enjoy your trip!" message.
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating itinerary:", error);
    if (error instanceof Error && error.message.includes('API key not valid')) {
         return "Error: The API key is invalid. Please ensure it is configured correctly.";
    }
    return "Error: Could not generate an itinerary. Please try again later.";
  }
};
