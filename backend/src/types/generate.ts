export interface GenerateRequest {
  prompt: string;
  provider?: string;
}
export interface GenerateResponse {
  provider: string;
  content: string;
}
