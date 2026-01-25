/**
 * Development API Logger
 * 
 * Logs all AI API calls and responses to the terminal when in development mode.
 * This helps developers debug and monitor AI interactions during development.
 */

const isDev = process.env.NODE_ENV === 'development';

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  cyan: '\x1b[36m',
  yellow: '\x1b[33m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  red: '\x1b[31m',
};

/**
 * Format a separator line for better readability
 */
function separator(char = '=', length = 80): string {
  return char.repeat(length);
}

/**
 * Format timestamp for log entries
 */
function timestamp(): string {
  return new Date().toISOString();
}

/**
 * Truncate long strings for display (optional, can be disabled)
 */
function truncateForDisplay(str: string, maxLength = 2000): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + `\n... [truncated, ${str.length - maxLength} more characters]`;
}

export interface ApiLogRequest {
  model: string;
  maxTokens: number;
  system?: string;
  messages: Array<{
    role: string;
    content: string | Array<unknown>;
  }>;
  hasImage?: boolean;
}

export interface ApiLogResponse {
  content: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
  durationMs: number;
}

export interface ApiLogError {
  error: unknown;
  durationMs: number;
}

/**
 * Log an API request to the terminal (dev mode only)
 */
export function logApiRequest(request: ApiLogRequest): void {
  if (!isDev) return;

  console.log('\n' + colors.cyan + separator('=') + colors.reset);
  console.log(colors.bright + colors.cyan + '🤖 CLAUDE API REQUEST' + colors.reset);
  console.log(colors.cyan + separator('=') + colors.reset);
  console.log(colors.dim + `Timestamp: ${timestamp()}` + colors.reset);
  console.log('');

  // Log model and configuration
  console.log(colors.yellow + '📋 Configuration:' + colors.reset);
  console.log(`  Model: ${colors.bright}${request.model}${colors.reset}`);
  console.log(`  Max Tokens: ${request.maxTokens}`);
  console.log(`  Has Image: ${request.hasImage ? 'Yes' : 'No'}`);
  console.log('');

  // Log system prompt if present
  if (request.system) {
    console.log(colors.magenta + '📝 System Prompt:' + colors.reset);
    console.log(colors.dim + separator('-', 60) + colors.reset);
    console.log(truncateForDisplay(request.system));
    console.log(colors.dim + separator('-', 60) + colors.reset);
    console.log('');
  }

  // Log messages
  console.log(colors.blue + '💬 Messages:' + colors.reset);
  for (const [index, message] of request.messages.entries()) {
    console.log(colors.dim + separator('-', 60) + colors.reset);
    console.log(`  [${index}] Role: ${colors.bright}${message.role}${colors.reset}`);
    
    if (typeof message.content === 'string') {
      console.log('  Content:');
      const lines = truncateForDisplay(message.content).split('\n');
      for (const line of lines) {
        console.log(`    ${line}`);
      }
    } else {
      console.log(`  Content: [Complex content with ${message.content.length} parts]`);
      for (const [partIndex, part] of message.content.entries()) {
        if (typeof part === 'object' && part !== null) {
          const partObj = part as Record<string, unknown>;
          if (partObj.type === 'image') {
            console.log(`    [${partIndex}] Image: (base64 data, ${(partObj.source as Record<string, unknown>)?.media_type || 'unknown type'})`);
          } else if (partObj.type === 'text') {
            console.log(`    [${partIndex}] Text: ${truncateForDisplay(String(partObj.text), 500)}`);
          } else {
            console.log(`    [${partIndex}] ${JSON.stringify(part).slice(0, 200)}`);
          }
        }
      }
    }
  }
  console.log(colors.dim + separator('-', 60) + colors.reset);
  console.log('');
}

/**
 * Log an API response to the terminal (dev mode only)
 */
export function logApiResponse(response: ApiLogResponse): void {
  if (!isDev) return;

  console.log(colors.green + separator('=') + colors.reset);
  console.log(colors.bright + colors.green + '✅ CLAUDE API RESPONSE' + colors.reset);
  console.log(colors.green + separator('=') + colors.reset);
  console.log(colors.dim + `Timestamp: ${timestamp()}` + colors.reset);
  console.log('');

  // Log usage statistics
  console.log(colors.yellow + '📊 Usage Statistics:' + colors.reset);
  console.log(`  Input Tokens: ${response.usage.inputTokens.toLocaleString()}`);
  console.log(`  Output Tokens: ${response.usage.outputTokens.toLocaleString()}`);
  console.log(`  Total Tokens: ${(response.usage.inputTokens + response.usage.outputTokens).toLocaleString()}`);
  console.log(`  Duration: ${response.durationMs.toFixed(0)}ms (${(response.durationMs / 1000).toFixed(2)}s)`);
  console.log('');

  // Log response content
  console.log(colors.green + '📤 Response Content:' + colors.reset);
  console.log(colors.dim + separator('-', 60) + colors.reset);
  console.log(response.content);
  console.log(colors.dim + separator('-', 60) + colors.reset);
  console.log('');

  console.log(colors.green + separator('=') + colors.reset);
  console.log('');
}

/**
 * Log an API error to the terminal (dev mode only)
 */
export function logApiError(error: ApiLogError): void {
  if (!isDev) return;

  console.log(colors.red + separator('=') + colors.reset);
  console.log(colors.bright + colors.red + '❌ CLAUDE API ERROR' + colors.reset);
  console.log(colors.red + separator('=') + colors.reset);
  console.log(colors.dim + `Timestamp: ${timestamp()}` + colors.reset);
  console.log(`Duration before error: ${error.durationMs.toFixed(0)}ms`);
  console.log('');

  console.log(colors.red + 'Error Details:' + colors.reset);
  if (error.error instanceof Error) {
    console.log(`  Name: ${error.error.name}`);
    console.log(`  Message: ${error.error.message}`);
    if (error.error.stack) {
      console.log('  Stack:');
      const stackLines = error.error.stack.split('\n').slice(0, 5);
      for (const line of stackLines) {
        console.log(`    ${line}`);
      }
    }
  } else {
    console.log(`  ${JSON.stringify(error.error, null, 2)}`);
  }

  console.log('');
  console.log(colors.red + separator('=') + colors.reset);
  console.log('');
}

/**
 * Log a summary line for quick scanning (dev mode only)
 */
export function logApiSummary(
  functionName: string,
  model: string,
  inputTokens: number,
  outputTokens: number,
  durationMs: number
): void {
  if (!isDev) return;

  const totalTokens = inputTokens + outputTokens;
  console.log(
    `${colors.dim}[${timestamp()}]${colors.reset} ` +
    `${colors.cyan}${functionName}${colors.reset} | ` +
    `Model: ${colors.bright}${model}${colors.reset} | ` +
    `Tokens: ${colors.yellow}${totalTokens.toLocaleString()}${colors.reset} ` +
    `(${inputTokens}→${outputTokens}) | ` +
    `${colors.green}${(durationMs / 1000).toFixed(2)}s${colors.reset}`
  );
}
