import axios from 'axios';
import type {
  Language,
  TranslateRequest,
  TranslateResponse,
  SimplifyRequest,
  SimplifyResponse,
  HealthCheck,
  DetectResponse
} from '../types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiService = {
  async getLanguages(): Promise<Language[]> {
    const response = await api.get<Language[]>('/languages');
    return response.data;
  },

  async healthCheck(): Promise<HealthCheck> {
    const response = await api.get<HealthCheck>('/health');
    return response.data;
  },

  async translate(
    text: string,
    srcLang: string,
    tgtLang: string = 'eng_Latn',
    file?: File
  ): Promise<TranslateResponse> {
    const formData = new FormData();

    if (file) {
      formData.append('file', file);
    } else {
      formData.append('text', text);
    }

    formData.append('src_lang', srcLang);
    formData.append('tgt_lang', tgtLang);

    const response = await api.post<TranslateResponse>('/translate', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },

  async simplify(text: string, useBullets: boolean = false): Promise<SimplifyResponse> {
    const formData = new FormData();
    formData.append('text', text);
    formData.append('use_bullets', String(useBullets));

    const response = await api.post<SimplifyResponse>('/simplify', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async detectLanguage(text: string): Promise<DetectResponse> {
    const formData = new FormData();
    formData.append('text', text);

    const response = await api.post<DetectResponse>('/detect', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },
};

export default apiService;
