// utils/claudeClient.ts
import { Anthropic } from '@anthropic-ai/sdk';

const apiKey = process.env.REACT_APP_ANTHROPIC_API_KEY;

const system_prompt = "Don't try to replace everything. Only the parts that really need some working. Parts can be phrases or multiple sentences. This is creative writing piece written by the user. You have to suggest ways to improve it by provding reword suggestions to relavant parts of the writing. Your suggestions has to be learning moments to the user and should be ground on key theory and fundamentals of creative writing.  Let the author be original. Your responses has to be structured in a JSON array to be used programatically. JSON object should include 'originalText'- part of te original text as a string, 'response' - your reasoning and learning moments as string, 'rewriteOptions'- you suggestions to replace the original text as an string array. Do not include any non-JSON strings. Respond only with valid JSON. Don't use ```json at the begining of the response"

const anthropic = new Anthropic({
  apiKey: apiKey,
  dangerouslyAllowBrowser: true
});

export default async function callClaude(prompt: string) {
  const response = await anthropic.messages.create({
    model: 'claude-opus-4-20250514', // or haiku/sonnet
    max_tokens: 2000,
    system:system_prompt,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  return response;
}
