import Anthropic from '@anthropic-ai/sdk';

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Model constants
export const CLAUDE_OPUS = 'claude-opus-4-20250514';
export const CLAUDE_SONNET = 'claude-sonnet-4-20250514';

export interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ClaudeResponse {
  content: string;
  thinking?: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
}

export interface ExtendedThinkingOptions {
  model?: string;
  maxTokens?: number;
  system?: string;
  budgetTokens?: number; // Budget for extended thinking (min 1024, max 32000)
}

/**
 * Helper function to sleep for a given number of milliseconds
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Send a message to Claude and get a response
 * Includes retry logic for transient errors (429, 529)
 */
export async function sendMessage(
  messages: ClaudeMessage[],
  options: {
    model?: string;
    maxTokens?: number;
    system?: string;
    maxRetries?: number;
  } = {}
): Promise<ClaudeResponse> {
  const {
    model = CLAUDE_SONNET,
    maxTokens = 4096,
    system,
    maxRetries = 3,
  } = options;

  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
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

      // Extract text content from response
      const textContent = response.content.find((block) => block.type === 'text');
      const content = textContent && 'text' in textContent ? textContent.text : '';

      return {
        content,
        usage: {
          inputTokens: response.usage.input_tokens,
          outputTokens: response.usage.output_tokens,
        },
      };
    } catch (error) {
      lastError = error as Error;
      
      // Check if this is a retryable error (429 rate limit or 529 overloaded)
      const errorMessage = String(error);
      const isRetryable = errorMessage.includes('429') || errorMessage.includes('529') || errorMessage.includes('overloaded');
      
      if (isRetryable && attempt < maxRetries) {
        // Exponential backoff: 2s, 4s, 8s
        const delay = Math.pow(2, attempt + 1) * 1000;
        console.log(`Claude API overloaded, retrying in ${delay/1000}s (attempt ${attempt + 1}/${maxRetries})...`);
        await sleep(delay);
        continue;
      }
      
      console.error('Claude API error:', error);
      throw error;
    }
  }
  
  throw lastError;
}

/**
 * Send a message to Claude Opus 4.5 with Extended Thinking enabled
 * This provides deeper analysis and reasoning for complex tasks
 * Uses streaming as required by Anthropic for long-running operations
 */
export async function sendMessageWithThinking(
  messages: ClaudeMessage[],
  options: ExtendedThinkingOptions = {}
): Promise<ClaudeResponse> {
  const {
    model = CLAUDE_OPUS,
    maxTokens = 32000, // Must be greater than budgetTokens
    budgetTokens = 10000, // Default 10k tokens for thinking
  } = options;

  try {
    // Extended thinking requires streaming for operations > 10 minutes
    // Using stream() and collecting the full response
    const stream = anthropic.messages.stream({
      model,
      max_tokens: maxTokens,
      thinking: {
        type: 'enabled',
        budget_tokens: budgetTokens,
      },
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    // Wait for the stream to complete and get the final message
    const response = await stream.finalMessage();

    // Extract thinking and text content from response
    let thinking = '';
    let content = '';
    
    for (const block of response.content) {
      if (block.type === 'thinking' && 'thinking' in block) {
        thinking = block.thinking;
      } else if (block.type === 'text' && 'text' in block) {
        content = block.text;
      }
    }

    return {
      content,
      thinking,
      usage: {
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      },
    };
  } catch (error) {
    console.error('Claude API error with thinking:', error);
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

    const textContent = response.content.find((block) => block.type === 'text');
    const content = textContent && 'text' in textContent ? textContent.text : '';

    return {
      content,
      usage: {
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      },
    };
  } catch (error) {
    console.error('Claude API error with image:', error);
    throw error;
  }
}

export default anthropic;
