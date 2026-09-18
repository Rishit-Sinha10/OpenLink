export interface GenerateRequest {
  prompt: string;
  provider?: string;
}
export interface GenerateResponse {
  provider: string;
  model: string;
  content: string;
}
