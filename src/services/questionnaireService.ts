import { API_BASE_URL } from '../api';
import { Questionnaire, QuestionnaireSubmission, QuestionnaireValidation } from '../types/questionnaire';

export const questionnaireService = {
  // Récupérer le questionnaire pour un service par ID (RECOMMANDÉ)
  async getForServiceId(serviceId: number): Promise<Questionnaire | null> {
    const url = `${API_BASE_URL}/api/questionnaires/for-service-id/${serviceId}`;
    console.log('🔍 Fetching questionnaire from:', url);
    
    const response = await fetch(url);
    console.log('📡 Response status:', response.status);
    
    if (response.status === 404) {
      console.log('❌ No questionnaire found for service ID:', serviceId);
      return null;
    }
    
    if (!response.ok) {
      const error = await response.json();
      console.error('❌ Error response:', error);
      throw new Error(error.detail || 'Erreur lors de la récupération du questionnaire');
    }
    
    const data = await response.json();
    console.log('✅ Questionnaire data received:', data);
    
    if (data.questionnaire_required && data.questionnaire) {
      console.log('📋 Questions count:', data.questionnaire.questions?.length || 0);
      console.log('📋 Questionnaire type from API:', data.questionnaire.questionnaire_type);
      return data.questionnaire;
    }
    
    console.log('❌ No questionnaire required');
    return null;
  },

  // Récupérer le questionnaire pour un service par nom (DEPRECATED)
  async getForService(serviceName: string): Promise<Questionnaire | null> {
    const url = `${API_BASE_URL}/api/questionnaires/for-service/${encodeURIComponent(serviceName)}`;
    console.log('🔍 Fetching questionnaire from:', url);
    
    const response = await fetch(url);
    console.log('📡 Response status:', response.status);
    
    if (response.status === 404) {
      console.log('❌ No questionnaire found for service:', serviceName);
      return null; // Pas de questionnaire pour ce service
    }
    
    if (!response.ok) {
      const error = await response.json();
      console.error('❌ Error response:', error);
      throw new Error(error.detail || 'Erreur lors de la récupération du questionnaire');
    }
    
    const data = await response.json();
    console.log('✅ Questionnaire data received:', data);
    
    // L'API retourne une structure imbriquée avec questionnaire_required et questionnaire
    if (data.questionnaire_required && data.questionnaire) {
      console.log('📋 Questions count:', data.questionnaire.questions?.length || 0);
      console.log('📋 Questionnaire type from API:', data.questionnaire.questionnaire_type);
      return data.questionnaire; // Retourner directement l'objet questionnaire
    }
    
    console.log('❌ No questionnaire required or questionnaire data missing');
    return null;
  },

  // Soumettre les réponses au questionnaire
  async submit(submission: QuestionnaireSubmission): Promise<QuestionnaireValidation> {
    // S'assurer que les réponses sont bien des booléens
    const cleanedSubmission = {
      ...submission,
      responses: Object.keys(submission.responses).reduce((acc, key) => {
        const value = submission.responses[key];
        acc[key] = typeof value === 'string' ? value === 'true' : Boolean(value);
        return acc;
      }, {} as Record<string, boolean>)
    };
    
    console.log('🚀 Submitting questionnaire:', submission);
    console.log('🧹 Cleaned submission:', cleanedSubmission);
    console.log('🚀 JSON payload:', JSON.stringify(cleanedSubmission));
    
    const response = await fetch(`${API_BASE_URL}/api/questionnaires/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cleanedSubmission),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erreur lors de la soumission du questionnaire');
    }
    
    return response.json();
  },

  // Valider l'éligibilité pour une réservation
  async validateBooking(bookingId: number): Promise<QuestionnaireValidation> {
    const response = await fetch(`${API_BASE_URL}/api/questionnaires/validate-booking/${bookingId}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erreur lors de la validation');
    }
    
    return response.json();
  },
};
