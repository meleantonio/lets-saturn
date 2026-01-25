import Anthropic from '@anthropic-ai/sdk';
import { logApiRequest, logApiResponse, logApiError, logApiSummary } from './dev-logger';

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ClaudeResponse {
  content: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
}

/**
 * Send a message to Claude and get a response
 */
export async function sendMessage(
  messages: ClaudeMessage[],
  options: {
    model?: string;
    maxTokens?: number;
    system?: string;
  } = {}
): Promise<ClaudeResponse> {
  const {
    model = 'claude-sonnet-4-20250514',
    maxTokens = 4096,
    system,
  } = options;

  const startTime = Date.now();

  // Log the request in dev mode
  logApiRequest({
    model,
    maxTokens,
    system,
    messages: messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
    hasImage: false,
  });

  try {
    const response = await anthropic.messages.create({
      model,
      max_tokens: maxTokens,
      system: system || undefined,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    const durationMs = Date.now() - startTime;

    // Extract text content from response
    const textContent = response.content.find((block) => block.type === 'text');
    const content = textContent && 'text' in textContent ? textContent.text : '';

    const result: ClaudeResponse = {
      content,
      usage: {
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      },
    };

    // Log the response in dev mode
    logApiResponse({
      content,
      usage: result.usage,
      durationMs,
    });

    // Log a summary line for quick scanning
    logApiSummary(
      'sendMessage',
      model,
      result.usage.inputTokens,
      result.usage.outputTokens,
      durationMs
    );

    return result;
  } catch (error) {
    const durationMs = Date.now() - startTime;
    
    // Log the error in dev mode
    logApiError({ error, durationMs });
    
    console.error('Claude API error:', error);
    throw error;
  }
}

/**
 * Send a message with an image (for document OCR)
 */
export async function sendMessageWithImage(
  prompt: string,
  imageBase64: string,
  mediaType: 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
  options: {
    model?: string;
    maxTokens?: number;
    system?: string;
  } = {}
): Promise<ClaudeResponse> {
  const {
    model = 'claude-sonnet-4-20250514',
    maxTokens = 4096,
    system,
  } = options;

  const startTime = Date.now();

  // Log the request in dev mode (without the full base64 image data)
  logApiRequest({
    model,
    maxTokens,
    system,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: mediaType,
              data: `[BASE64_IMAGE: ${imageBase64.length} characters]`,
            },
          },
          {
            type: 'text',
            text: prompt,
          },
        ],
      },
    ],
    hasImage: true,
  });

  try {
    const response = await anthropic.messages.create({
      model,
      max_tokens: maxTokens,
      system: system || undefined,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType,
                data: imageBase64,
              },
            },
            {
              type: 'text',
              text: prompt,
            },
          ],
        },
      ],
    });

    const durationMs = Date.now() - startTime;

    const textContent = response.content.find((block) => block.type === 'text');
    const content = textContent && 'text' in textContent ? textContent.text : '';

    const result: ClaudeResponse = {
      content,
      usage: {
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      },
    };

    // Log the response in dev mode
    logApiResponse({
      content,
      usage: result.usage,
      durationMs,
    });

    // Log a summary line for quick scanning
    logApiSummary(
      'sendMessageWithImage',
      model,
      result.usage.inputTokens,
      result.usage.outputTokens,
      durationMs
    );

    return result;
  } catch (error) {
    const durationMs = Date.now() - startTime;
    
    // Log the error in dev mode
    logApiError({ error, durationMs });
    
    console.error('Claude API error with image:', error);
    throw error;
  }
}

export default anthropic;
