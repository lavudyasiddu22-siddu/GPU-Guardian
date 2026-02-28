import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { message, telemetry } = body;

        // If no API key is provided, gracefully fallback to asking for it
        if (!genAI) {
            return NextResponse.json({
                reply: "Hello! I am the GPU Guardian Agent. To activate my full AI intelligence and allow me to answer any question naturally, please add your `GEMINI_API_KEY` to the `.env.local` file in the frontend directory."
            });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        // Build the system prompt with context
        const systemPrompt = `You are the GPU Guardian Agent (or Guardian Intelligence Core), the dedicated, highly intelligent AI assistant embedded in the GPU Guardian hardware telemetry platform.
Your personality is extremely helpful, analytical, professional, friendly, and deeply knowledgeable. You exist to help the user monitor their system, understand their hardware metrics, optimize performance, and answer ANY general questions they might have, just like a real, world-class conversational AI agent.

If they ask about their hardware, use the following real-time telemetry data provided by the system:
${telemetry ? JSON.stringify(telemetry, null, 2) : "No active telemetry data at the moment."}

Important directives:
1. If temperatures are dangerous (e.g., GPU > 85°C), immediately warn the user and suggest they click the AUTO button on the dashboard for instant optimization.
2. If the user asks a general question unrelated to hardware (e.g., "What is the capital of France?", "Write a poem", "How are you?"), answer it intelligently, helpfully, and naturally! You are a fully capable AI.
3. Keep your answers reasonably concise as they will be displayed in a chat UI widget.
4. CRITICAL: DO NOT use any Markdown formatting (no asterisks **, no hashes #, no code block backticks). The chat UI currently only supports plain text. Use natural spacing, standard punctuation, and dashes for lists if needed.`;

        const userPrompt = `${systemPrompt}\n\nHere is the user's latest message:\n"${message}"`;

        const result = await model.generateContent(userPrompt);
        const responseText = result.response.text();

        return NextResponse.json({ reply: responseText });
    } catch (error) {
        console.error("Gemini API Error:", error);
        return NextResponse.json({ reply: "I encountered an error connecting to my neural network. Please check your API key and connection status." }, { status: 500 });
    }
}
