export interface Language {
  code: string;
  name: string;
}

export interface TranslateRequest {
  text?: string;
  file?: File;
  src_lang: string;
  tgt_lang: string;
}

export interface TranslateResponse {
  translated_text: string;
  detected_lang: string | null;
  src_lang: string;
  tgt_lang: string;
}

export interface SimplifyRequest {
  text: string;
  use_bullets?: boolean;
}

export interface SimplifyResponse {
  simplified_text: string;
}

export interface HealthCheck {
  status: string;
  gemini_configured: boolean;
}

export interface DetectResponse {
  language_code: string | null;
  script_code: string | null;
}

export type InputMode = 'text' | 'pdf';

export interface AppState {
  inputMode: InputMode;
  sourceLanguage: string;
  targetLanguage: string;
  inputText: string;
  translatedText: string;
  simplifiedText: string;
  isSimplifyEnabled: boolean;
  isLoading: boolean;
  error: string | null;
  detectedLanguage: string | null;
}
