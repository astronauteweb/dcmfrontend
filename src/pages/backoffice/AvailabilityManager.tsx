import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { backofficeService } from '../../services/backofficeService';
import { Plus, Trash2, X } from 'lucide-react';
import { Calendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Practitioner {
  id: number;
  name: string;
}

interface TimeSlot {
  start_time: string;
  end_time: string;
}

interface Availability {
  id: number;
  start_datetime: string;
  end_datetime: string;
  recurrence_pattern: string | null;
}

interface CalendarEvent {
  id: number;
  title: string;
  start: Date;
  end: Date;
  resource: Availability;
}

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales: { 'fr-FR': fr },
});

// Fonction utilitaire pour générer les jours ouvrés entre deux dates
const getWeekdaysBetweenDates = (startDate: string, endDate: string): string[] => {
  const dates: string[] = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
    const dayOfWeek = date.getDay();
    // 1 = Lundi, 2 = Mardi, ..., 5 = Vendredi (exclut 0 = Dimanche et 6 = Samedi)
    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
      dates.push(date.toISOString().split('T')[0]);
    }
  }
  
  return dates;
};

const AvailabilityManager: React.FC = () => {
  const auth = useAuth();
  const [practitioners, setPractitioners] = useState<Practitioner[]>([]);
    const [selectedPractitioner, setSelectedPractitioner] = useState<string>(auth?.user?.practitioner?.id.toString() || '');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
      const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([
    { start_time: '09:00', end_time: '13:00' },
    { start_time: '14:00', end_time: '18:00' },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [existingAvailabilities, setExistingAvailabilities] = useState<Availability[]>([]);
  const [viewStartDate, setViewStartDate] = useState<string>('');
    const [viewEndDate, setViewEndDate] = useState<string>('');
    const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  const minTime = new Date();
  minTime.setHours(8, 0, 0);
  const maxTime = new Date();
  maxTime.setHours(19, 0, 0);

    useEffect(() => {
    if (auth?.user?.practitioner?.id && !selectedPractitioner) {
      setSelectedPractitioner(auth.user.practitioner.id.toString());
    }
  }, [auth?.user]);

  useEffect(() => {
    const fetchPractitioners = async () => {
      try {
        const data = await backofficeService.getPractitioners();
        setPractitioners(data);
      } catch (error) {
        console.error('Failed to fetch practitioners', error);
      }
    };
    fetchPractitioners();
  }, []);

  useEffect(() => {
    if (selectedPractitioner) {
      fetchAvailabilities();
    }
  }, [selectedPractitioner, viewStartDate, viewEndDate]);

  // Supprimé: handleDayChange - plus besoin de sélection manuelle des jours

  const handleTimeSlotChange = (index: number, field: keyof TimeSlot, value: string) => {
    const newTimeSlots = [...timeSlots];
    newTimeSlots[index][field] = value;
    setTimeSlots(newTimeSlots);
  };

  const addTimeSlot = () => {
    setTimeSlots([...timeSlots, { start_time: '', end_time: '' }]);
  };

  const removeTimeSlot = (index: number) => {
    setTimeSlots(timeSlots.filter((_, i) => i !== index));
  };

      const fetchAvailabilities = async () => {
    if (!selectedPractitioner) return;
    try {
      const data = await backofficeService.getAvailabilities(parseInt(selectedPractitioner, 10), viewStartDate, viewEndDate);
      setExistingAvailabilities(data);
    } catch (error) {
      console.error('Failed to fetch availabilities', error);
      setError('Erreur lors de la récupération des disponibilités.');
    }
  };

    const handleDeleteAvailability = async (availabilityId: number) => {
        if (!confirm('Êtes-vous sûr de vouloir supprimer cette disponibilité ?')) return;

    try {
      await backofficeService.deleteAvailability(availabilityId);
            setExistingAvailabilities(prev => prev.filter(a => a.id !== availabilityId));
      setSelectedEvent(null); // Fermer la modale après suppression
    } catch (error) {
      console.error('Failed to delete availability', error);
      setError('Erreur lors de la suppression de la disponibilité.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    // Validation des champs obligatoires
    if (!auth?.user?.practitioner?.id) {
      setError('Praticien non identifié. Veuillez vous reconnecter.');
      setLoading(false);
      return;
    }

    if (!startDate) {
      setError('La date de début est obligatoire.');
      setLoading(false);
      return;
    }

    if (!endDate) {
      setError('La date de fin est obligatoire. Même pour un seul jour, veuillez saisir la même date que la date de début.');
      setLoading(false);
      return;
    }

    // Validation: date de fin >= date de début
    if (new Date(endDate) < new Date(startDate)) {
      setError('La date de fin doit être égale ou postérieure à la date de début.');
      setLoading(false);
      return;
    }

    // Validation des créneaux horaires
    if (timeSlots.some(ts => !ts.start_time || !ts.end_time)) {
      setError('Tous les créneaux horaires doivent avoir une heure de début et une heure de fin.');
      setLoading(false);
      return;
    }

    try {
      // Générer automatiquement les jours ouvrés entre les dates
      const weekdays = getWeekdaysBetweenDates(startDate, endDate);
      
      if (weekdays.length === 0) {
        setError('Aucun jour ouvré trouvé dans la période sélectionnée.');
        setLoading(false);
        return;
      }

      let totalCreated = 0;
      
      // Créer les disponibilités pour chaque jour ouvré
      for (const date of weekdays) {
        const payload = {
          practitioner_id: auth.user.practitioner.id,
          date: date,
          time_slots: timeSlots,
        };
        
        const response = await backofficeService.createDailyAvailability(payload);
        totalCreated += response.created_count;
      }

      setSuccessMessage(`${totalCreated} créneaux de disponibilité ont été créés avec succès sur ${weekdays.length} jours ouvrés.`);
      fetchAvailabilities(); // Re-fetch to show the new availabilities
      
      // Reset form
      setStartDate('');
      setEndDate('');
      
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue lors de la création des disponibilités.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h1 className="text-3xl font-bold text-gray-900">Gestionnaire de Disponibilités</h1>
        <p className="mt-2 text-base text-gray-600">
          Ajoutez des disponibilités récurrentes pour les praticiens.
        </p>
      </div>

      {/* Section de visualisation */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
        <h2 className="text-xl font-bold text-gray-800">Calendrier des disponibilités</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label htmlFor="practitioner-view" className="block text-sm font-medium text-gray-700">Praticien</label>
            <select id="practitioner-view" value={selectedPractitioner} onChange={e => setSelectedPractitioner(e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">
              <option value="" disabled>Sélectionner un praticien</option>
              {practitioners.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="view-start-date" className="block text-sm font-medium text-gray-700">Afficher à partir du</label>
            <input type="date" id="view-start-date" value={viewStartDate} onChange={e => setViewStartDate(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
          </div>
          <div>
            <label htmlFor="view-end-date" className="block text-sm font-medium text-gray-700">Jusqu'au</label>
            <input type="date" id="view-end-date" value={viewEndDate} onChange={e => setViewEndDate(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
          </div>
        </div>

        <div style={{ height: '600px' }} className="mt-6">
          <Calendar
            localizer={localizer}
            events={existingAvailabilities.map(avail => ({
              id: avail.id,
              title: 'Disponible',
              start: new Date(avail.start_datetime),
              end: new Date(avail.end_datetime),
              resource: avail,
            }))}
            startAccessor="start"
            endAccessor="end"
            culture='fr-FR'
            messages={{
                next: "Suivant",
                previous: "Précédent",
                today: "Aujourd'hui",
                month: "Mois",
                week: "Semaine",
                day: "Jour",
                agenda: "Agenda",
                date: "Date",
                time: "Heure",
                event: "Événement",
            }}
            onSelectEvent={event => setSelectedEvent(event)}
            defaultView={Views.MONTH}
            min={minTime}
            max={maxTime}
          />
        </div>
      </div>

      {/* Section d'ajout */}
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
        <h2 className="text-xl font-bold text-gray-800">Ajouter des disponibilités</h2>
        {auth?.user?.practitioner && <p className="text-sm text-gray-600">Vous ajoutez des disponibilités pour : <strong>{auth.user.practitioner.name}</strong></p>}

        {/* Notifications */}
        {error && <div className="p-4 mb-4 text-sm text-red-700 bg-red-100 rounded-lg" role="alert">{error}</div>}
        {successMessage && <div className="p-4 mb-4 text-sm text-green-700 bg-green-100 rounded-lg" role="alert">{successMessage}</div>}

        {/* Section 1: Période */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="start-date" className="block text-sm font-medium text-gray-700">
              Date de début <span className="text-red-600">*</span>
            </label>
            <input 
              type="date" 
              id="start-date" 
              value={startDate} 
              onChange={e => setStartDate(e.target.value)} 
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" 
              required 
            />
          </div>
          <div>
            <label htmlFor="end-date" className="block text-sm font-medium text-gray-700">
              Date de fin <span className="text-red-600">*</span>
            </label>
            <input 
              type="date" 
              id="end-date" 
              value={endDate} 
              onChange={e => setEndDate(e.target.value)} 
              min={startDate}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" 
              required 
            />
            <p className="mt-1 text-xs text-gray-500">
              Obligatoire. Pour un seul jour, saisissez la même date que la date de début.
            </p>
          </div>
        </div>

        {/* Info sur les jours ouvrés */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <strong>📅 Jours ouvrés automatiques :</strong> Les disponibilités seront créées automatiquement pour tous les jours ouvrés (lundi à vendredi) entre les dates sélectionnées.
          </p>
        </div>

        {/* Section 2: Créneaux horaires */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Créneaux horaires</label>
          <div className="mt-2 space-y-2">
            {timeSlots.map((slot, index) => (
              <div key={index} className="flex items-center gap-2">
                <input type="time" value={slot.start_time} onChange={e => handleTimeSlotChange(index, 'start_time', e.target.value)} className="w-full border-gray-300 rounded-md shadow-sm" />
                <span>-</span>
                <input type="time" value={slot.end_time} onChange={e => handleTimeSlotChange(index, 'end_time', e.target.value)} className="w-full border-gray-300 rounded-md shadow-sm" />
                <button type="button" onClick={() => removeTimeSlot(index)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
            <button type="button" onClick={addTimeSlot} className="flex items-center px-4 py-2 border border-dashed rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
              <Plus className="w-4 h-4 mr-2" />
              Ajouter un créneau
            </button>
          </div>
        </div>

        {/* Section 4: Soumission */}
        <div className="flex justify-end">
          <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-300 flex items-center">
            {loading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>}
            {loading ? 'Création...' : 'Créer les disponibilités'}
          </button>
        </div>
      </form>

      {/* Modale de détails de l'événement */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
          <div className="relative mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center pb-3">
              <h3 className="text-lg font-bold">Détails de la disponibilité</h3>
              <button onClick={() => setSelectedEvent(null)} className="p-1 rounded-full hover:bg-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-sm">
              <p><strong>Début :</strong> {format(selectedEvent.start, 'dd/MM/yyyy HH:mm', { locale: fr })}</p>
              <p><strong>Fin :</strong> {format(selectedEvent.end, 'dd/MM/yyyy HH:mm', { locale: fr })}</p>
              <p><strong>Récurrent :</strong> {selectedEvent.resource.recurrence_pattern ? 'Oui' : 'Non'}</p>
              <div className="flex justify-end mt-4">
                <button 
                  onClick={() => handleDeleteAvailability(selectedEvent.id)} 
                  className="px-4 py-2 bg-red-600 text-white text-base font-medium rounded-md shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AvailabilityManager;
