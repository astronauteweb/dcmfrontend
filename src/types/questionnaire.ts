export interface QuestionnaireQuestion {
  id: string;
  text: string;
  type: 'boolean' | 'text' | 'select';
  options?: string[];
  required: boolean;
}

export interface Questionnaire {
  id: number;
  questionnaire_type: string;
  service_name: string;
  title: string;
  description: string;
  questions: QuestionnaireQuestion[];
}

export interface QuestionnaireResponse {
  question_id: string;
  response: boolean | string;
}

export interface QuestionnaireSubmission {
  booking_id: number;
  questionnaire_type: string;
  responses: Record<string, boolean | string>;
}

export interface QuestionnaireValidation {
  is_eligible: boolean;
  contraindications: string[];
  message?: string;
}
