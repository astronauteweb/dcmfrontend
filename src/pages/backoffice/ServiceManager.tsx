import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Settings, 
  AlertTriangle, 
  Save, 
  Edit,
  Clock,
  Tag,
  FileText,
  AlertCircle
} from 'lucide-react';
import { API_BASE_URL } from '../../api';
import { authService } from '../../services/authService';

interface Service {
  id: number;
  name: string;
  description: string | null;
  price_cents: number;
  duration_minutes: number;
  category_id: number | null;
  category?: {
    id: number;
    name: string;
    slug: string;
  };
  available: boolean;
  practitioners_required: number;
  needs_questionnaire: boolean;
  buffer_before_minutes: number;
  buffer_after_minutes: number;
  target_audience: string | null;
  detailed_description: string | null;
  benefits: string | null;
}

interface Category {
  id: number;
  name: string;
  slug: string;
}

export const ServiceManager: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [editedService, setEditedService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadServices();
    loadCategories();
  }, []);

  const loadServices = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/services`);
      if (!response.ok) throw new Error('Erreur de chargement des services');
      const data = await response.json();
      setServices(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/categories`);
      if (!response.ok) throw new Error('Erreur de chargement des catégories');
      const data = await response.json();
      setCategories(data);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const handleSelectService = (service: Service) => {
    setSelectedService(service);
    setEditedService({ ...service });
    setShowWarning(false);
    setError(null);
  };

  const handleInputChange = (field: keyof Service, value: any) => {
    if (!editedService) return;
    setEditedService({ ...editedService, [field]: value });
  };

  const handleSave = () => {
    setShowWarning(true);
  };

  const confirmSave = async () => {
    if (!editedService) return;
    
    try {
      setSaving(true);
      setError(null);
      
      const headers = await authService.getAuthHeaders();
      
      const payload = {
        name: editedService.name,
        description: editedService.description,
        detailed_description: editedService.detailed_description,
        benefits: editedService.benefits,
        duration_minutes: editedService.duration_minutes,
        category_id: editedService.category_id,
        buffer_before_minutes: editedService.buffer_before_minutes,
        buffer_after_minutes: editedService.buffer_after_minutes,
        target_audience: editedService.target_audience,
      };

      const response = await fetch(`${API_BASE_URL}/api/services/${editedService.id}`, {
        method: 'PUT',
        headers: {
          ...headers,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Erreur lors de la sauvegarde');
      }

      const updatedService = await response.json();
      setServices(services.map(s => s.id === updatedService.id ? updatedService : s));
      setSelectedService(updatedService);
      setEditedService(updatedService);
      setShowWarning(false);
      
      // Success message (could be replaced by a toast)
      alert('✅ Service modifié avec succès !');
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    setEditedService(selectedService);
    setShowWarning(false);
    setError(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center">
          <Settings className="w-8 h-8 text-pink-600 mr-3" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestion des Services</h1>
            <p className="text-gray-600 mt-1">Modifier les informations des services existants</p>
          </div>
        </div>
      </div>

      {/* Bandeau d'avertissement permanent */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-300 rounded-xl p-3 sm:p-4 shadow-lg"
      >
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <AlertTriangle className="w-6 h-6 sm:w-8 sm:h-8 text-red-600 animate-pulse" />
          </div>
          <div className="ml-3 sm:ml-4 flex-1">
            <h3 className="text-base sm:text-lg font-bold text-red-900 mb-1">
              ⚠️ ZONE CRITIQUE
            </h3>
            <p className="text-sm sm:text-base text-red-800 font-medium">
              Toute modification peut provoquer des instabilités du système.
            </p>
            <p className="text-xs sm:text-sm text-red-700 mt-1 sm:mt-2 hidden sm:block">
              Vérifiez attentivement vos modifications avant de les enregistrer. Les changements affecteront immédiatement le site public et les futures réservations.
            </p>
          </div>
        </div>
      </motion.div>

      <div className="lg:grid lg:grid-cols-3 lg:gap-6">
        {/* Liste des services - Cachée sur mobile si un service est sélectionné */}
        <div className={`lg:col-span-1 ${selectedService ? 'hidden lg:block' : 'block'}`}>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
              <h2 className="font-semibold text-gray-900">Services ({services.length})</h2>
            </div>
            <div className="divide-y divide-gray-200 max-h-[400px] lg:max-h-[600px] overflow-y-auto">
              {services.map((service) => (
                <button
                  key={service.id}
                  onClick={() => handleSelectService(service)}
                  className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors ${
                    selectedService?.id === service.id ? 'bg-pink-50 border-l-4 border-pink-500' : ''
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{service.name}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {(service.price_cents / 100).toFixed(2)} € • {service.duration_minutes} min
                      </p>
                      {service.category && (
                        <span className="inline-block mt-1 px-2 py-0.5 text-xs bg-gray-100 text-gray-700 rounded">
                          {service.category.name}
                        </span>
                      )}
                    </div>
                    {selectedService?.id === service.id && (
                      <Edit className="w-4 h-4 text-pink-500 flex-shrink-0 ml-2" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Formulaire d'édition - Affiché en plein écran sur mobile si un service est sélectionné */}
        <div className={`lg:col-span-2 ${selectedService ? 'block' : 'hidden lg:block'}`}>
          <AnimatePresence mode="wait">
            {editedService ? (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
              >
                <div className="mb-6">
                  {/* Bouton retour mobile */}
                  <button
                    onClick={() => {
                      setSelectedService(null);
                      setEditedService(null);
                    }}
                    className="lg:hidden mb-4 flex items-center text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Retour à la liste
                  </button>
                  
                  <h2 className="text-xl font-bold text-gray-900 flex items-center">
                    <Edit className="w-5 h-5 mr-2 text-pink-600" />
                    Modifier le service #{editedService.id}
                  </h2>
                </div>

                {error && (
                  <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg">
                    <div className="flex">
                      <AlertCircle className="w-5 h-5 text-red-500 mr-2 flex-shrink-0" />
                      <p className="text-red-700 text-sm">{error}</p>
                    </div>
                  </div>
                )}

                <div className="space-y-6">
                  {/* Nom du service */}
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                      <Tag className="w-4 h-4 mr-2" />
                      Nom du service
                    </label>
                    <input
                      type="text"
                      value={editedService.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    />
                  </div>

                  {/* Description courte */}
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                      <FileText className="w-4 h-4 mr-2" />
                      Description courte
                    </label>
                    <textarea
                      value={editedService.description || ''}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      placeholder="Description courte du service..."
                    />
                  </div>

                  {/* Description détaillée */}
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                      <FileText className="w-4 h-4 mr-2" />
                      Description détaillée
                    </label>
                    <textarea
                      value={editedService.detailed_description || ''}
                      onChange={(e) => handleInputChange('detailed_description', e.target.value)}
                      rows={5}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      placeholder="Description détaillée du service..."
                    />
                  </div>

                  {/* Bénéfices */}
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                      <FileText className="w-4 h-4 mr-2" />
                      Bénéfices
                      <span className="ml-2 text-xs text-gray-500 font-normal">(séparez par des virgules)</span>
                    </label>
                    <textarea
                      value={editedService.benefits || ''}
                      onChange={(e) => handleInputChange('benefits', e.target.value)}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      placeholder="Ex: Détente profonde, Améliore le sommeil, Renforce le lien parent-enfant"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      ℹ️ Séparez chaque bénéfice par une virgule
                    </p>
                  </div>

                  {/* Catégorie */}
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                      Catégorie
                    </label>
                    <select
                      value={editedService.category_id || ''}
                      onChange={(e) => handleInputChange('category_id', e.target.value ? parseInt(e.target.value) : null)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    >
                      <option value="">Aucune catégorie</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Public cible */}
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                      <Tag className="w-4 h-4 mr-2" />
                      Public cible
                    </label>
                    <input
                      type="text"
                      value={editedService.target_audience || ''}
                      onChange={(e) => handleInputChange('target_audience', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      placeholder="Ex: De 5 kg à 18 mois"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Durée */}
                    <div>
                      <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                        <Clock className="w-4 h-4 mr-2" />
                        Durée (minutes)
                      </label>
                      <input
                        type="number"
                        value={editedService.duration_minutes}
                        onChange={(e) => handleInputChange('duration_minutes', parseInt(e.target.value))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      />
                    </div>

                    {/* Buffer avant */}
                    <div>
                      <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                        <Clock className="w-4 h-4 mr-2" />
                        Buffer avant (min)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={editedService.buffer_before_minutes}
                        onChange={(e) => handleInputChange('buffer_before_minutes', parseInt(e.target.value) || 0)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      />
                    </div>

                    {/* Buffer après */}
                    <div>
                      <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                        <Clock className="w-4 h-4 mr-2" />
                        Buffer après (min)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={editedService.buffer_after_minutes}
                        onChange={(e) => handleInputChange('buffer_after_minutes', parseInt(e.target.value) || 0)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-4 mt-8 pt-6 border-t border-gray-200">
                  <button
                    onClick={cancelEdit}
                    className="px-6 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="px-6 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-lg font-medium transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {saving ? 'Enregistrement...' : 'Enregistrer'}
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center"
              >
                <Settings className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun service sélectionné</h3>
                <p className="text-gray-500">
                  Sélectionnez un service dans la liste pour le modifier
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Modal d'avertissement */}
      <AnimatePresence>
        {showWarning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowWarning(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Grosse alerte */}
              <div className="flex items-center justify-center mb-6">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-12 h-12 text-red-600" />
                </div>
              </div>
              
              <h3 className="text-2xl font-bold text-gray-900 text-center mb-4">
                ⚠️ ATTENTION ⚠️
              </h3>
              
              <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 mb-6">
                <p className="text-red-800 font-semibold text-center mb-2">
                  Vous êtes sur le point de modifier un service
                </p>
                <p className="text-red-700 text-sm text-center">
                  Cette action affectera toutes les futures réservations. Les réservations existantes ne seront pas impactées.
                </p>
              </div>

              <div className="space-y-2 mb-6 text-sm text-gray-700">
                <p><strong>Service :</strong> {editedService?.name}</p>
                <p><strong>Nouveau prix :</strong> {editedService && (editedService.price_cents / 100).toFixed(2)} €</p>
                <p><strong>Nouvelle durée :</strong> {editedService?.duration_minutes} minutes</p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowWarning(false)}
                  className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={confirmSave}
                  disabled={saving}
                  className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? 'Enregistrement...' : 'Confirmer'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
