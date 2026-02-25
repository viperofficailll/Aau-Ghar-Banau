// AI Blueprint API Type Definitions

export interface GenerateParams {
  SquareFeet: number;
  Beds: number;
  Baths: number;
  Garages: number;
}

export interface RecommendParams {
  SquareFeet: number;
  Beds: number;
  Baths: number;
  Garages: number;
}

export interface ClassifyFormSchema {
  image: File;
}

export interface Recommendation {
  SquareFeet: number;
  Beds: number;
  Baths: number;
  Garages: number;
  image: string; // base64
  match_score: number;
}

export interface GenerateResult {
  ganImage: string; // base64
  ganParams: GenerateParams;
  recommendations: Recommendation[];
}

export interface ClassifyResult {
  uploadedImage: string; // base64 or URL
  predictions: {
    SquareFeet: number;
    Beds: number;
    Baths: number;
    Garages: number;
  };
  validationConfidence: number;
}

export interface RecommendResult {
  recommendations: Recommendation[];
  inputParams: RecommendParams;
}

// API Response Interfaces
export interface GenerateApiResponse {
  image: string; // base64
  parameters: GenerateParams;
}

export interface ClassifyApiResponse {
  predictions: {
    SquareFeet: number;
    Beds: number;
    Baths: number;
    Garages: number;
  };
  processing_time: number;
  validation_confidence: number;
}

export interface RecommendApiResponse {
  recommendations: Recommendation[];
  processing_time: number;
}

export interface HealthResponse {
  classifier: 'ready' | 'not_loaded';
  generator: 'ready' | 'not_loaded';
  recommender: 'ready' | 'not_loaded';
  device: string;
}
