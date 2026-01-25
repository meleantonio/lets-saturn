import { readFileSync } from 'fs';
import { join } from 'path';

// Cache for loaded prompts to avoid repeated file reads
const promptCache: Map<string, string> = new Map();

/**
 * Load a prompt from a markdown file in the prompts directory
 * @param category - The subdirectory (system, sections, analysis, parsing)
 * @param name - The prompt file name without extension
 * @returns The prompt content as a string
 */
export function loadPrompt(category: string, name: string): string {
  const cacheKey = `${category}/${name}`;
  
  // Return cached version if available
  if (promptCache.has(cacheKey)) {
    return promptCache.get(cacheKey)!;
  }
  
  const promptPath = join(process.cwd(), 'prompts', category, `${name}.md`);
  
  try {
    const content = readFileSync(promptPath, 'utf-8');
    promptCache.set(cacheKey, content);
    return content;
  } catch (error) {
    console.error(`Failed to load prompt: ${promptPath}`, error);
    throw new Error(`Prompt file not found: ${category}/${name}.md`);
  }
}

/**
 * Load a system prompt
 */
export function loadSystemPrompt(name: string): string {
  return loadPrompt('system', name);
}

/**
 * Load a section generation prompt
 */
export function loadSectionPrompt(name: string): string {
  return loadPrompt('sections', name);
}

/**
 * Load an analysis prompt
 */
export function loadAnalysisPrompt(name: string): string {
  return loadPrompt('analysis', name);
}

/**
 * Load a parsing prompt
 */
export function loadParsingPrompt(name: string): string {
  return loadPrompt('parsing', name);
}

/**
 * Clear the prompt cache (useful for development/hot-reloading)
 */
export function clearPromptCache(): void {
  promptCache.clear();
}

/**
 * Template variable replacement in prompts
 * Replaces {{variable}} with the corresponding value from the data object
 */
export function fillPromptTemplate(template: string, data: Record<string, unknown>): string {
  let result = template;
  
  // Handle conditional blocks: {{#if variable}}...{{else}}...{{/if}}
  result = result.replace(/\{\{#if\s+(\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (match, varName, content) => {
    const value = data[varName];
    const hasElse = content.includes('{{else}}');
    
    if (hasElse) {
      const [ifContent, elseContent] = content.split('{{else}}');
      return value ? ifContent : elseContent;
    }
    
    return value ? content : '';
  });
  
  // Handle simple variable replacement: {{variable}}
  result = result.replace(/\{\{([^#/][^}]*)\}\}/g, (match, varPath) => {
    const parts = varPath.trim().split('.');
    let value: unknown = data;
    
    for (const part of parts) {
      if (value && typeof value === 'object' && part in (value as Record<string, unknown>)) {
        value = (value as Record<string, unknown>)[part];
      } else {
        return match; // Keep original if path doesn't exist
      }
    }
    
    if (value === null || value === undefined) {
      return 'Not provided';
    }
    
    if (typeof value === 'object') {
      return JSON.stringify(value, null, 2);
    }
    
    return String(value);
  });
  
  return result;
}

/**
 * Load and fill a prompt template in one step
 */
export function getPrompt(category: string, name: string, data?: Record<string, unknown>): string {
  const template = loadPrompt(category, name);
  
  if (!data) {
    return template;
  }
  
  return fillPromptTemplate(template, data);
}
