export interface TokenUsage {
  inputTokens: number | null;
  outputTokens: number | null;
  totalTokens: number | null;
}

export interface GenerateRequest {
  prompt: string;
  provider?: string;
}

export interface GenerateResponse {
  provider: string;
  model: string;
  content: string;
  usage?: TokenUsage;
}
