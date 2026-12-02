import OpenAI from 'openai';

const DEFAULT_BASE_URL = 'https://integrate.api.nvidia.com/v1';
const DEFAULT_MODEL = 'meta/llama-3.3-70b-instruct';

function getApiKey(): string | undefined {
  return process.env.NVIDIA_API_KEY || process.env.OPENAI_API_KEY;
}

export function getAIModel(): string {
  return process.env.OPENAI_MODEL || DEFAULT_MODEL;
}

export function getAIBaseURL(): string {
  return process.env.OPENAI_BASE_URL || DEFAULT_BASE_URL;
}

let _client: OpenAI | null = null;

export function getOpenAIClient(): OpenAI {
  if (_client) return _client;
  const apiKey = getApiKey();
  _client = new OpenAI({
    apiKey: apiKey || 'not-configured',
    baseURL: getAIBaseURL(),
  });
  return _client;
}

export function assertAIConfigured(): void {
  if (!getApiKey()) {
    throw new Error('AI is not configured: missing NVIDIA_API_KEY (or OPENAI_API_KEY).');
  }
}

/** @deprecated use assertAIConfigured */
export function assertGenkitConfigured(): void {
  assertAIConfigured();
}
