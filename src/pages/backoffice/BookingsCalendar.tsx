import React, { useState, useEffect } from 'react';
import { format, startOfWeek, addDays, parseISO, endOfWeek } from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  ChevronLeft, 
  ChevronRight, 
  List, 
  Grid, 
  User, 
  Waves, 
  Sparkles,
  Trash2,
  X,
  Lightbulb,
  Clock,
  Filter,
  Calendar
} from 'lucide-react';
import { backofficeService } from '../../services/backofficeService';
import { useAuth } from '../../contexts/AuthContext';

interface Booking {
  id: number;
  start_time: string;
  end_time: string;
  client_name?: string;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  status: string;
  service_id: number;
  notes?: string;
  service?: {
    id: number;
    name: string;
    duration_minutes: number;
    buffer_before_minutes?: number;
    buffer_after_minutes?: number;
    room_type_required?: string;
  };
  room?: {
    id: number;
    name: string;
    room_type?: string;
    type?: string;
  };
  practitioners?: Array<{
    id: number;
    name: string;
  }>;
}

const BookingsCalendar: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('calendar');
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [practitioners, setPractitioners] = useState<Array<{ id: number; name: string }>>([]);
  const [selectedPractitioner, setSelectedPractitioner] = useState<string>('me');
  const [statusFilter, setStatusFilter] = useState<string>('active');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [calendarView, setCalendarView] = useState<'week' | 'day'>('week');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickerMonth, setPickerMonth] = useState<Date>(new Date()); // Mois affiché dans le picker
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const { user } = useAuth();
  const myPractitionerId = user?.practitioner?.id;

  // Heures de 9h à 18h
  const timeSlots = Array.from({ length: 10 }, (_, i) => {
    const hour = i + 9;
    return `${hour.toString().padStart(2, '0')}:00`;
  });

    useEffect(() => {
    loadPractitioners();
  }, []);

  useEffect(() => {
    loadBookings();
  }, [currentWeek, selectedPractitioner]);

    const loadPractitioners = async () => {
    try {
      const data = await backofficeService.getPractitioners();
      setPractitioners(data);
    } catch (err) {
      console.error('Error loading practitioners:', err);
    }
  };

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError(null);
            let practitionerIds: number[] = [];
      if (selectedPractitioner === 'all') {
        // No specific IDs needed, backend will handle 'all'
      } else if (selectedPractitioner !== 'me') {
        practitionerIds = [parseInt(selectedPractitioner, 10)];
      }

      const includeAll = selectedPractitioner === 'all';
      const data = await backofficeService.getBookings(practitionerIds, undefined, undefined, includeAll);
      // Adapter les données du backend au format attendu
      const adaptedBookings = data.map((booking: any) => ({
        ...booking,
        client_name: booking.client_name || booking.customer_name,
        room: booking.room ? {
          ...booking.room,
          room_type: booking.room.room_type || booking.room.type
        } : undefined
      }));
      setBookings(adaptedBookings);
    } catch (err) {
      setError('Erreur lors du chargement des réservations');
      console.error('Error loading bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteBooking = async (bookingId: number) => {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette réservation ? Le créneau sera libéré et redeviendra disponible.')) {
      return;
    }

    const reason = prompt('Raison de l\'annulation (optionnel):');
    if (reason === null) {
      return; // L'utilisateur a annulé
    }

    try {
      await backofficeService.cancelBooking(bookingId, reason || undefined);
      
      // Afficher un message de confirmation
      alert('✅ Réservation annulée avec succès.\n\nLe créneau est maintenant libéré et disponible pour de nouvelles réservations.');
      
      // Recharger les données depuis le serveur
      await loadBookings();
    } catch (err: any) {
      console.error('Error canceling booking:', err);
      
      // Afficher le message d'erreur détaillé du serveur
      const errorMessage = err?.response?.data?.detail || err?.message || 'Erreur inconnue';
      alert(`❌ Erreur lors de l'annulation de la réservation\n\n${errorMessage}`);
    }
  };

  const getWeekDays = (date: Date) => {
    const start = startOfWeek(date, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  };

  // Fonction utilitaire pour filtrer par statut et date
  const filterBookings = (bookingsList: Booking[]) => {
    let filtered = [...bookingsList];

    // Filtrer par statut
    if (statusFilter === 'active') {
      filtered = filtered.filter(booking => booking.status.toLowerCase() !== 'canceled');
    } else if (statusFilter !== 'all') {
      filtered = filtered.filter(booking => booking.status.toLowerCase() === statusFilter);
    }

    // Filtrer par date (uniquement pour la vue liste)
    if (viewMode === 'list' && dateFilter !== 'all') {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      filtered = filtered.filter(booking => {
        const bookingDate = parseISO(booking.start_time);
        
        switch (dateFilter) {
          case 'today':
            return bookingDate >= today && bookingDate < addDays(today, 1);
          case 'week':
            const weekStart = startOfWeek(now, { locale: fr });
            const weekEnd = endOfWeek(now, { locale: fr });
            return bookingDate >= weekStart && bookingDate <= weekEnd;
          case 'upcoming':
            return bookingDate >= now;
          default:
            return true;
        }
      });
    }

    return filtered;
  };

  const getBookingsForDay = (dayKey: string) => {
    const dayBookings = bookings.filter(booking => {
      const bookingDate = format(parseISO(booking.start_time), 'yyyy-MM-dd');
      return bookingDate === dayKey;
    });
    
    // Appliquer le filtre de statut aussi pour la vue calendrier
    if (statusFilter === 'active') {
      return dayBookings.filter(booking => booking.status.toLowerCase() !== 'canceled');
    } else if (statusFilter !== 'all') {
      return dayBookings.filter(booking => booking.status.toLowerCase() === statusFilter);
    }
    
    return dayBookings;
  };

  // Fonction pour obtenir les couleurs selon le type de salle
  const getServiceColors = (roomType?: string, status?: string) => {
    // Priorité 1: Statut annulé = rouge
    if (status?.toLowerCase() === 'canceled') {
      return {
        bg: 'bg-red-100',
        border: 'border-red-400',
        text: 'text-red-700'
      };
    }

    // Priorité 2: Couleurs selon le type de salle (toujours les mêmes, badge "MOI" pour différencier)
    if (roomType === 'spa_bath_room') {
      return {
        bg: 'bg-blue-100',
        border: 'border-blue-300', 
        text: 'text-blue-800'
      };
    } else if (roomType === 'massage_room') {
      return {
        bg: 'bg-orange-100',
        border: 'border-orange-300',
        text: 'text-orange-800'
      };
    }

    // Par défaut: gris
    return {
      bg: 'bg-gray-100',
      border: 'border-gray-300',
      text: 'text-gray-800'
    };
  };

  const openModal = (booking: Booking) => {
    setSelectedBooking(booking);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedBooking(null);
  };

  const formatTime = (dateString: string) => {
    return format(parseISO(dateString), 'HH:mm', { locale: fr });
  };

  const formatDate = (dateString: string) => {
    return format(parseISO(dateString), 'dd/MM/yyyy', { locale: fr });
  };


  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentWeek);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentWeek(newDate);
    setSelectedDate(newDate); // Synchroniser avec la vue jour
  };

  const navigateDay = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
    setSelectedDate(newDate);
    setCurrentWeek(newDate); // Synchroniser avec la vue semaine
  };

  const goToDate = (dateString: string) => {
    const newDate = new Date(dateString);
    setSelectedDate(newDate);
    setCurrentWeek(newDate);
  };

  // Gestion du swipe pour mobile
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    
    if (isLeftSwipe) {
      // Swipe vers la gauche = jour suivant
      navigateDay('next');
    }
    if (isRightSwipe) {
      // Swipe vers la droite = jour précédent
      navigateDay('prev');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600 mb-4">{error}</p>
        <button
          onClick={loadBookings}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* En-tête */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Réservations</h1>
            <p className="mt-2 text-base text-gray-600">
              Gérez vos réservations et votre planning
            </p>
          </div>
          <div className="flex items-center space-x-2 mt-4 sm:mt-0">
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'list' 
                  ? 'bg-blue-100 text-blue-700' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <List className="w-4 h-4 inline mr-1" />
              Liste
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'calendar' 
                  ? 'bg-blue-100 text-blue-700' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Grid className="w-4 h-4 inline mr-1" />
              Calendrier
            </button>
            
            {/* Bouton Rafraîchir */}
            <button
              onClick={loadBookings}
              className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
              title="Rafraîchir les réservations"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>


        </div>
      </div>

      {viewMode === 'calendar' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {/* Barre de navigation et sélection de date */}
          <div className="space-y-3 mb-6">
            {/* Ligne 1: Sélecteur de vue + Filtres + Date picker */}
            <div className="flex flex-col lg:flex-row items-center lg:items-center gap-3">
              {/* Gauche: Sélecteur de vue */}
              <div className="flex items-center justify-center space-x-2 w-full lg:w-auto">
                <button
                  onClick={() => setCalendarView('week')}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    calendarView === 'week'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  📅 Semaine
                </button>
                <button
                  onClick={() => setCalendarView('day')}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    calendarView === 'day'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  📆 Jour
                </button>
              </div>

              {/* Filtres - Boutons segmentés */}
              <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 w-full lg:flex-1">
                {/* Filtre praticien */}
                <div className="flex items-center justify-center space-x-2 w-full sm:w-auto">
                  <User className="w-4 h-4 text-gray-500" />
                  <div className="inline-flex rounded-lg border border-gray-300 bg-gray-50 p-1">
                    <button
                      onClick={() => setSelectedPractitioner('me')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                        selectedPractitioner === 'me'
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Mon planning
                    </button>
                    <button
                      onClick={() => setSelectedPractitioner('all')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                        selectedPractitioner === 'all'
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Tous
                    </button>
                    {practitioners.map(p => (
                      <button
                        key={p.id}
                        onClick={() => setSelectedPractitioner(p.id.toString())}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                          selectedPractitioner === p.id.toString()
                            ? 'bg-white text-blue-700 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        {p.name.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Filtre statut */}
                <div className="flex items-center justify-center space-x-2 w-full sm:w-auto">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <div className="inline-flex rounded-lg border border-gray-300 bg-gray-50 p-1">
                    <button
                      onClick={() => setStatusFilter('active')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                        statusFilter === 'active'
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Actives
                    </button>
                    <button
                      onClick={() => setStatusFilter('all')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                        statusFilter === 'all'
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Tous
                    </button>
                    <button
                      onClick={() => setStatusFilter('confirmed')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                        statusFilter === 'confirmed'
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      ✓
                    </button>
                    <button
                      onClick={() => setStatusFilter('pending_hold')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                        statusFilter === 'pending_hold'
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      ⏳
                    </button>
                    <button
                      onClick={() => setStatusFilter('canceled')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                        statusFilter === 'canceled'
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      ❌
                    </button>
                  </div>
                </div>
              </div>

              {/* Date picker + Bouton Aujourd'hui */}
              <div className="flex items-center justify-center lg:justify-end space-x-2 w-full lg:w-auto">
                {/* Sélecteur de date élégant */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowDatePicker(!showDatePicker);
                      // Réinitialiser le mois du picker à la date actuelle quand on ouvre
                      if (!showDatePicker) {
                        setPickerMonth(calendarView === 'week' ? currentWeek : selectedDate);
                      }
                    }}
                    className="flex items-center space-x-2 px-4 py-2 bg-white border-2 border-gray-300 rounded-lg hover:border-blue-400 transition-colors shadow-sm"
                  >
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium text-gray-700">
                      {format(calendarView === 'week' ? currentWeek : selectedDate, 'dd MMMM yyyy', { locale: fr })}
                    </span>
                    <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${showDatePicker ? 'rotate-90' : ''}`} />
                  </button>

                {/* Mini calendrier dropdown */}
                {showDatePicker && (
                  <>
                    {/* Overlay pour fermer */}
                    <div 
                      className="fixed inset-0 z-[100] bg-black/20" 
                      onClick={() => setShowDatePicker(false)}
                    />
                    
                    {/* Calendrier - Centré sur mobile, aligné à droite sur desktop */}
                    <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 md:absolute md:left-auto md:right-0 md:top-auto md:translate-x-0 md:translate-y-0 md:mt-2 p-4 bg-white border border-gray-200 rounded-lg shadow-xl z-[101] min-w-[280px] max-w-[90vw]">
                      <div className="space-y-3">
                        {/* Navigation mois */}
                        <div className="flex items-center justify-between">
                          <button
                            onClick={() => {
                              const newMonth = new Date(pickerMonth);
                              newMonth.setMonth(newMonth.getMonth() - 1);
                              setPickerMonth(newMonth);
                            }}
                            className="p-1 hover:bg-gray-100 rounded"
                          >
                            <ChevronLeft className="w-5 h-5 text-gray-600" />
                          </button>
                          <span className="text-sm font-semibold text-gray-900">
                            {format(pickerMonth, 'MMMM yyyy', { locale: fr })}
                          </span>
                          <button
                            onClick={() => {
                              const newMonth = new Date(pickerMonth);
                              newMonth.setMonth(newMonth.getMonth() + 1);
                              setPickerMonth(newMonth);
                            }}
                            className="p-1 hover:bg-gray-100 rounded"
                          >
                            <ChevronRight className="w-5 h-5 text-gray-600" />
                          </button>
                        </div>

                        {/* Jours de la semaine */}
                        <div className="grid grid-cols-7 gap-1 text-center">
                          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, i) => (
                            <div key={i} className="text-xs font-medium text-gray-500 py-1">
                              {day}
                            </div>
                          ))}
                        </div>

                        {/* Jours du mois */}
                        <div className="grid grid-cols-7 gap-1">
                          {(() => {
                            const firstDay = new Date(pickerMonth.getFullYear(), pickerMonth.getMonth(), 1);
                            const lastDay = new Date(pickerMonth.getFullYear(), pickerMonth.getMonth() + 1, 0);
                            const startDay = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
                            const days = [];
                            const currentDisplayDate = calendarView === 'week' ? currentWeek : selectedDate;

                            // Jours vides avant le 1er
                            for (let i = 0; i < startDay; i++) {
                              days.push(<div key={`empty-${i}`} className="py-1" />);
                            }

                            // Jours du mois
                            for (let day = 1; day <= lastDay.getDate(); day++) {
                              const date = new Date(pickerMonth.getFullYear(), pickerMonth.getMonth(), day);
                              const isToday = format(date, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
                              const isSelected = format(date, 'yyyy-MM-dd') === format(currentDisplayDate, 'yyyy-MM-dd');

                              days.push(
                                <button
                                  key={day}
                                  onClick={() => {
                                    goToDate(format(date, 'yyyy-MM-dd'));
                                    setShowDatePicker(false);
                                  }}
                                  className={`py-1 text-sm rounded hover:bg-blue-50 transition-colors ${
                                    isSelected ? 'bg-blue-600 text-white font-bold hover:bg-blue-700' :
                                    isToday ? 'bg-blue-100 text-blue-700 font-semibold' :
                                    'text-gray-700'
                                  }`}
                                >
                                  {day}
                                </button>
                              );
                            }

                            return days;
                          })()}
                        </div>
                      </div>
                    </div>
                  </>
                )}
                </div>

                {/* Bouton Aujourd'hui */}
                <button
                  onClick={() => {
                    const today = new Date();
                    setSelectedDate(today);
                    setCurrentWeek(today);
                  }}
                  className="px-3 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-medium rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-sm"
                >
                  🎯 Aujourd'hui
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => calendarView === 'week' ? navigateWeek('prev') : navigateDay('prev')}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            <span className="text-lg font-semibold text-gray-900">
              {calendarView === 'week' 
                ? `Semaine du ${format(startOfWeek(currentWeek, { weekStartsOn: 1 }), 'd MMMM yyyy', { locale: fr })}`
                : format(selectedDate, 'EEEE d MMMM yyyy', { locale: fr })
              }
            </span>

            <button
              onClick={() => calendarView === 'week' ? navigateWeek('next') : navigateDay('next')}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Vue Semaine */}
          {calendarView === 'week' && (
          <div className="bg-gray-50 rounded-lg overflow-x-auto">
            <div className="min-w-[800px]">
              {/* En-têtes des jours */}
              <div className="grid border-b border-gray-200" style={{ gridTemplateColumns: '80px repeat(7, minmax(120px, 1fr))' }}>
                <div className="p-4 bg-gray-50 border-r border-gray-200">
                  <div className="text-xs font-medium text-gray-500">Heure</div>
                </div>
                {getWeekDays(currentWeek).map((day, index) => (
                  <div key={index} className="p-3 bg-gradient-to-r from-orange-50 to-blue-50 border-r border-gray-200 text-center">
                    <div className="text-sm font-semibold text-gray-800">
                      {format(day, 'EEE d', { locale: fr })}
                    </div>
                    <div className="flex items-center justify-center space-x-1 mt-1 flex-wrap">
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-800">
                        <User className="w-3 h-3 mr-1" />
                        <span className="hidden sm:inline">Massage</span>
                        <span className="sm:hidden">M</span>
                      </span>
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                        <Waves className="w-3 h-3 mr-1" />
                        <span className="hidden sm:inline">Eau</span>
                        <span className="sm:hidden">E</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Lignes d'heures */}
              {timeSlots.map((time) => (
                <div key={time} className="grid border-b border-gray-100" style={{ gridTemplateColumns: '80px repeat(7, minmax(120px, 1fr))' }}>
                  <div className="p-4 bg-gray-50 border-r border-gray-200 text-center">
                    <div className="text-sm font-medium text-gray-700">{time}</div>
                  </div>
                  {getWeekDays(currentWeek).map((day, dayIndex) => {
                    const dayKey = format(day, 'yyyy-MM-dd');
                    const dayBookings = getBookingsForDay(dayKey);
                    
                    // Filtrer les réservations pour ce créneau horaire
                    const timeSlotBookings = dayBookings.filter(booking => {
                      const bookingStart = parseISO(booking.start_time);
                      const bookingHour = format(bookingStart, 'HH:mm');
                      return bookingHour === time;
                    });

                    // Calculer la hauteur nécessaire selon le nombre de réservations et leurs durées
                    let maxHeight = 60; // Hauteur de base
                    if (timeSlotBookings.length > 0) {
                      // Pour chaque réservation, calculer sa hauteur
                      const bookingHeights = timeSlotBookings.map(booking => {
                        const startTime = parseISO(booking.start_time);
                        const endTime = parseISO(booking.end_time);
                        const durationMinutes = (endTime.getTime() - startTime.getTime()) / (1000 * 60);
                        return (durationMinutes / 60) * 60; // Hauteur proportionnelle
                      });
                      
                      // Hauteur = somme des hauteurs + espacement entre les cartes
                      const totalHeight = bookingHeights.reduce((sum, h) => sum + h, 0) + (timeSlotBookings.length - 1) * 8;
                      maxHeight = Math.max(60, totalHeight + 16); // +16 pour les marges
                    }
                    const cellHeight = maxHeight;
                    
                    return (
                      <div 
                        key={dayIndex} 
                        className="relative border-r border-gray-200 bg-white hover:bg-gray-50"
                        style={{ minHeight: `${cellHeight}px` }}
                      >
                        {timeSlotBookings.map((booking: Booking, index: number) => {
                          const roomType = booking.service?.room_type_required;
                          // Déterminer si c'est ma réservation (seulement quand on affiche tous les plannings)
                          const isMine = selectedPractitioner === 'all' && myPractitionerId && booking.practitioners?.some((p: any) => p.id === myPractitionerId);
                          const colors = getServiceColors(roomType, booking.status);
                          
                          // Calculer la durée en minutes et la hauteur correspondante
                          const startTime = parseISO(booking.start_time);
                          const endTime = parseISO(booking.end_time);
                          const durationMinutes = (endTime.getTime() - startTime.getTime()) / (1000 * 60);
                          const heightPerHour = 60; // Hauteur d'une cellule d'1h
                          const cardHeight = (durationMinutes / 60) * heightPerHour;
                          
                          // Détecter les conflits (même praticien, même heure, statuts actifs)
                          const practitionerIds = booking.practitioners?.map(p => p.id) || [];
                          const hasConflict = timeSlotBookings.some((otherBooking, otherIndex) => {
                            if (otherIndex === index) return false;
                            const otherPractitionerIds = otherBooking.practitioners?.map(p => p.id) || [];
                            const sharesPractitioner = practitionerIds.some(id => otherPractitionerIds.includes(id));
                            const bothActive = ['confirmed', 'pending_hold'].includes(booking.status.toLowerCase()) &&
                                             ['confirmed', 'pending_hold'].includes(otherBooking.status.toLowerCase());
                            return sharesPractitioner && bothActive;
                          });
                          
                          // Position verticale - calculer en fonction des hauteurs précédentes
                          let topOffset = 4;
                          for (let i = 0; i < index; i++) {
                            const prevBooking = timeSlotBookings[i];
                            const prevStartTime = parseISO(prevBooking.start_time);
                            const prevEndTime = parseISO(prevBooking.end_time);
                            const prevDurationMinutes = (prevEndTime.getTime() - prevStartTime.getTime()) / (1000 * 60);
                            const prevHeight = Math.max(44, (prevDurationMinutes / 60) * 60 - 8);
                            topOffset += prevHeight + 8; // +8 pour l'espacement
                          }
                          
                          return (
                            <div
                              key={booking.id}
                              onClick={() => openModal(booking)}
                              className={`absolute cursor-pointer rounded-lg p-2 shadow-md hover:shadow-lg transition-all duration-200 ${
                                colors.bg
                              } ${
                                isMine 
                                  ? 'border border-pink-600 ring-1 ring-pink-500' 
                                  : hasConflict 
                                    ? 'border-2 ring-2 ring-red-400 border-red-400' 
                                    : `${colors.border} border-2`
                              }`}
                              style={{
                                left: '4px',
                                right: '4px',
                                top: `${topOffset}px`,
                                height: `${Math.max(44, cardHeight - 8)}px`, // Hauteur dynamique selon la durée, min 44px
                                zIndex: isMine ? 20 : (10 + index)
                              }}
                              title={hasConflict ? `⚠️ CONFLIT - Même praticien sur ce créneau` : ''}
                            >
                              {/* Indicateurs */}
                              <div className="absolute -top-1 -right-1 flex items-center space-x-1">
                                {hasConflict && (
                                  <div className="bg-red-500 text-white text-[8px] px-1 py-0.5 rounded-full font-bold">
                                    ⚠️
                                  </div>
                                )}
                                {booking.notes && (
                                  <div className="bg-amber-500 text-white text-[8px] px-1 py-0.5 rounded-full">
                                    <Lightbulb className="w-2 h-2" />
                                  </div>
                                )}
                              </div>

                              {/* Contenu */}
                              <div className="flex items-center justify-between h-full">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center space-x-1">
                                    <div className={`text-sm font-semibold ${colors.text} truncate leading-tight flex-1`}>
                                      {booking.service?.name || `Service #${booking.service_id}`}
                                    </div>
                                    {durationMinutes > 60 && (
                                      <div className="inline-flex items-center px-1.5 py-0.5 bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-[9px] font-bold rounded-full shadow-sm ring-1 ring-purple-200 flex-shrink-0">
                                        <svg className="w-2.5 h-2.5 mr-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        {Math.floor(durationMinutes / 60)}h{durationMinutes % 60 > 0 ? (durationMinutes % 60).toString().padStart(2, '0') : ''}
                                      </div>
                                    )}
                                  </div>
                                  <div className="text-xs text-gray-700 truncate mt-0.5 font-medium">
                                    {booking.client_name || booking.customer_name}
                                  </div>
                                </div>
                                <div className="flex flex-col items-end ml-2">
                                  <div className="text-xs text-gray-600 font-semibold tabular-nums">
                                    {format(parseISO(booking.start_time), 'HH:mm')}
                                  </div>
                                  <div className={`text-[9px] px-1.5 py-0.5 rounded mt-0.5 font-medium ${
                                    booking.status === 'confirmed' ? 'bg-green-200 text-green-800' :
                                    booking.status === 'pending_hold' ? 'bg-yellow-200 text-yellow-800' :
                                    booking.status === 'canceled' ? 'bg-red-200 text-red-800' :
                                    'bg-gray-200 text-gray-700'
                                  }`}>
                                    {booking.status === 'confirmed' ? '✓' : 
                                     booking.status === 'pending_hold' ? '⏳' : 
                                     booking.status === 'canceled' ? '❌' : '?'}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          )}

          {/* Vue Jour - Optimisée pour mobile avec swipe */}
          {calendarView === 'day' && (
            <div 
              className="bg-gray-50 rounded-lg touch-pan-y relative"
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              {/* Indicateur de swipe pour mobile */}
              <div className="md:hidden flex items-center justify-center py-2 text-xs text-gray-400">
                <ChevronLeft className="w-4 h-4" />
                <span className="mx-2">Glissez pour changer de jour</span>
                <ChevronRight className="w-4 h-4" />
              </div>

              {/* Légende des couleurs */}
              <div className="flex items-center justify-center space-x-4 mb-4 p-3 bg-white rounded-lg">
                <div className="flex items-center space-x-1">
                  <div className="w-4 h-4 bg-orange-100 border border-orange-300 rounded"></div>
                  <span className="text-xs text-gray-600">Massage</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-4 h-4 bg-blue-100 border border-blue-300 rounded"></div>
                  <span className="text-xs text-gray-600">Eau</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-4 h-4 bg-red-100 border border-red-400 rounded"></div>
                  <span className="text-xs text-gray-600">Annulé</span>
                </div>
              </div>

              {/* Créneaux horaires du jour */}
              <div className="space-y-2">
                {timeSlots.map((time) => {
                  const dayKey = format(selectedDate, 'yyyy-MM-dd');
                  const dayBookings = getBookingsForDay(dayKey);
                  
                  const timeSlotBookings = dayBookings.filter(booking => {
                    const bookingStart = parseISO(booking.start_time);
                    const bookingHour = format(bookingStart, 'HH:mm');
                    return bookingHour === time;
                  });

                  return (
                    <div key={time} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                      <div className="flex items-start">
                        {/* Heure */}
                        <div className="flex-shrink-0 w-16">
                          <div className="text-lg font-bold text-gray-700">{time}</div>
                        </div>

                        {/* Réservations */}
                        <div className="flex-1 space-y-2">
                          {timeSlotBookings.length === 0 ? (
                            <div className="text-sm text-gray-400 italic">Aucune réservation</div>
                          ) : (
                            timeSlotBookings.map((booking: Booking) => {
                              const roomType = booking.service?.room_type_required;
                              const isMine = selectedPractitioner === 'all' && myPractitionerId && booking.practitioners?.some((p: any) => p.id === myPractitionerId);
                              const colors = getServiceColors(roomType, booking.status);
                              
                              // Calculer la durée
                              const startTime = parseISO(booking.start_time);
                              const endTime = parseISO(booking.end_time);
                              const durationMinutes = (endTime.getTime() - startTime.getTime()) / (1000 * 60);
                              const showDurationBadge = durationMinutes > 60;
                              
                              return (
                                <div
                                  key={booking.id}
                                  onClick={() => openModal(booking)}
                                  className={`${colors.bg} ${
                                    isMine 
                                      ? 'border border-pink-600 ring-1 ring-pink-500' 
                                      : `${colors.border} border-2`
                                  } rounded-lg p-3 cursor-pointer hover:shadow-md transition-all`}
                                >
                                  <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                      <div className="flex items-center space-x-2">
                                        <div className={`text-sm font-bold ${colors.text}`}>
                                          {booking.service?.name || `Service #${booking.service_id}`}
                                        </div>
                                        {showDurationBadge && (
                                          <div className="inline-flex items-center px-2 py-0.5 bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-xs font-bold rounded-full shadow-md ring-2 ring-purple-200">
                                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            {durationMinutes >= 60 ? `${Math.floor(durationMinutes / 60)}h${durationMinutes % 60 > 0 ? (durationMinutes % 60).toString().padStart(2, '0') : ''}` : `${durationMinutes}min`}
                                          </div>
                                        )}
                                      </div>
                                      <div className="text-sm text-gray-700 mt-1">
                                        {booking.client_name || booking.customer_name}
                                      </div>
                                      <div className="text-xs text-gray-500 mt-1">
                                        {booking.practitioners?.map(p => p.name).join(', ')}
                                      </div>
                                    </div>
                                    
                                    {/* Badges */}
                                    <div className="flex flex-col items-end space-y-1">
                                      {booking.notes && (
                                        <div className="bg-amber-500 text-white text-[8px] px-1.5 py-0.5 rounded-full">
                                          💡
                                        </div>
                                      )}
                                      <div className={`text-[10px] px-2 py-0.5 rounded-full ${
                                        booking.status === 'confirmed' ? 'bg-green-200 text-green-800' :
                                        booking.status === 'pending_hold' ? 'bg-yellow-200 text-yellow-800' :
                                        booking.status === 'canceled' ? 'bg-red-200 text-red-800' :
                                        'bg-gray-200 text-gray-700'
                                      }`}>
                                        {booking.status === 'confirmed' ? '✓ Confirmé' : 
                                         booking.status === 'pending_hold' ? '⏳ En attente' : 
                                         booking.status === 'canceled' ? '❌ Annulé' : booking.status}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {viewMode === 'list' && (
        <div className="space-y-4">
          {/* Barre de filtres pour la vue liste */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex flex-wrap items-center gap-4">
              {/* Filtre praticien - Boutons segmentés */}
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-gray-500" />
                <div className="inline-flex rounded-lg border border-gray-300 bg-gray-50 p-1">
                  <button
                    onClick={() => setSelectedPractitioner('me')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                      selectedPractitioner === 'me'
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Mon planning
                  </button>
                  <button
                    onClick={() => setSelectedPractitioner('all')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                      selectedPractitioner === 'all'
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Tous
                  </button>
                  {practitioners.map(p => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPractitioner(p.id.toString())}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                        selectedPractitioner === p.id.toString()
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      {p.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Filtre statut - Boutons segmentés */}
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <div className="inline-flex rounded-lg border border-gray-300 bg-gray-50 p-1">
                  <button
                    onClick={() => setStatusFilter('active')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                      statusFilter === 'active'
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Actives
                  </button>
                  <button
                    onClick={() => setStatusFilter('all')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                      statusFilter === 'all'
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Tous
                  </button>
                  <button
                    onClick={() => setStatusFilter('confirmed')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                      statusFilter === 'confirmed'
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    ✓
                  </button>
                  <button
                    onClick={() => setStatusFilter('pending_hold')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                      statusFilter === 'pending_hold'
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    ⏳
                  </button>
                  <button
                    onClick={() => setStatusFilter('canceled')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                      statusFilter === 'canceled'
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    ❌
                  </button>
                </div>
              </div>

              {/* Filtre temporel - Boutons segmentés */}
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <div className="inline-flex rounded-lg border border-gray-300 bg-gray-50 p-1">
                  <button
                    onClick={() => setDateFilter('all')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                      dateFilter === 'all'
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Toutes
                  </button>
                  <button
                    onClick={() => setDateFilter('today')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                      dateFilter === 'today'
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Aujourd'hui
                  </button>
                  <button
                    onClick={() => setDateFilter('week')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                      dateFilter === 'week'
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Semaine
                  </button>
                  <button
                    onClick={() => setDateFilter('upcoming')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                      dateFilter === 'upcoming'
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    À venir
                  </button>
                </div>
              </div>
            </div>
          </div>
          {filterBookings(bookings).length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Aucune réservation trouvée
            </div>
          ) : (
            filterBookings(bookings).map((booking) => {
              const isMine = selectedPractitioner === 'all' && myPractitionerId && booking.practitioners?.some(p => p.id === myPractitionerId);
              return (
              <div key={booking.id} className={`rounded-lg shadow-sm border p-6 relative ${isMine ? 'border-pink-300 ring-1 ring-pink-200 bg-pink-50' : 'bg-white border-gray-200'}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {booking.service?.name || `Service #${booking.service_id}`}
                      </h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                        booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {booking.status}
                      </span>
                      {isMine && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-pink-100 text-pink-700">
                          Moi
                        </span>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                      <div className="space-y-2">
                        <div className="flex items-center">
                          <User className="w-4 h-4 mr-2" />
                          <span>{booking.client_name || booking.customer_name}</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-4 h-4 mr-2 text-center">@</span>
                          <span>{booking.customer_email}</span>
                        </div>
                        {booking.customer_phone && (
                          <div className="flex items-center">
                            <span className="w-4 h-4 mr-2 text-center">📞</span>
                            <span>{booking.customer_phone}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="space-y-2">
                        {booking.room && (
                          <div className="flex items-center">
                            <span className="w-4 h-4 mr-2 text-center">🏠</span>
                            <span>{booking.room.name}</span>
                          </div>
                        )}
                        <div className="flex items-center">
                          <span className="w-4 h-4 mr-2 text-center">📅</span>
                          <span className="font-medium">
                            {format(parseISO(booking.start_time), 'dd/MM/yyyy', { locale: fr })}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-2" />
                          <span>
                            {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
                          </span>
                        </div>
                        {booking.practitioners && booking.practitioners.length > 0 && (
                          <div className="flex items-center">
                            <Sparkles className="w-4 h-4 mr-2" />
                            <span>{booking.practitioners.map(p => p.name).join(', ')}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => deleteBooking(booking.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Supprimer la réservation"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                {booking.notes && (
                  <div className="absolute bottom-3 right-3 flex items-center rounded-full bg-amber-100 text-amber-700 px-2 py-1 shadow-sm">
                    <Lightbulb className="w-4 h-4" aria-hidden="true" />
                    <span className="sr-only">Notes présentes</span>
                  </div>
                )}
              </div>
            );
            })
          )}
        </div>
      )}

      {/* Modal pour les détails de réservation */}
      {showModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50 backdrop-blur-sm" onClick={closeModal}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            {/* En-tête avec couleur selon le type de service */}
            <div className={`p-6 rounded-t-2xl ${
              selectedBooking.service?.room_type_required === 'massage_room' 
                ? 'bg-gradient-to-r from-orange-500 to-orange-600' 
                : 'bg-gradient-to-r from-blue-500 to-blue-600'
            }`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white mb-2">
                    {selectedBooking.service?.name || `Service #${selectedBooking.service_id}`}
                  </h3>
                  <div className="flex items-center space-x-3">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      selectedBooking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      selectedBooking.status === 'pending_hold' ? 'bg-yellow-100 text-yellow-800' :
                      selectedBooking.status === 'canceled' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {selectedBooking.status === 'confirmed' ? '✓ Confirmé' : 
                       selectedBooking.status === 'pending_hold' ? '⏳ En attente' : 
                       selectedBooking.status === 'canceled' ? '❌ Annulé' : selectedBooking.status}
                    </span>
                    <span className="text-white text-sm font-medium">
                      ID: #{selectedBooking.id}
                    </span>
                  </div>
                </div>
                <button
                  onClick={closeModal}
                  className="text-white hover:bg-white/20 transition-colors rounded-lg p-2"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Contenu */}
            <div className="p-6 space-y-6">
              {/* Informations client */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center">
                  <User className="w-4 h-4 mr-2" />
                  Informations client
                </h4>
                <div className="space-y-2">
                  <div className="flex items-start">
                    <span className="text-sm font-medium text-gray-500 w-24">Nom :</span>
                    <span className="text-sm text-gray-900 font-semibold">{selectedBooking.client_name || selectedBooking.customer_name}</span>
                  </div>
                  <div className="flex items-start">
                    <span className="text-sm font-medium text-gray-500 w-24">Email :</span>
                    <a href={`mailto:${selectedBooking.customer_email}`} className="text-sm text-blue-600 hover:text-blue-800">
                      {selectedBooking.customer_email}
                    </a>
                  </div>
                  {selectedBooking.customer_phone && (
                    <div className="flex items-start">
                      <span className="text-sm font-medium text-gray-500 w-24">Téléphone :</span>
                      <a href={`tel:${selectedBooking.customer_phone}`} className="text-sm text-blue-600 hover:text-blue-800">
                        {selectedBooking.customer_phone}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Date et heure */}
              <div className="bg-blue-50 rounded-xl p-4">
                <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center">
                  <Calendar className="w-4 h-4 mr-2" />
                  Date et horaires
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-500">Date :</span>
                    <span className="text-sm text-gray-900 font-semibold">{formatDate(selectedBooking.start_time)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-500">Début :</span>
                    <span className="text-sm text-gray-900 font-semibold">{formatTime(selectedBooking.start_time)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-500">Fin :</span>
                    <span className="text-sm text-gray-900 font-semibold">{formatTime(selectedBooking.end_time)}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-blue-200">
                    <span className="text-sm font-medium text-gray-500">Durée :</span>
                    <span className="text-sm text-blue-700 font-bold">
                      {(() => {
                        const start = parseISO(selectedBooking.start_time);
                        const end = parseISO(selectedBooking.end_time);
                        const minutes = (end.getTime() - start.getTime()) / (1000 * 60);
                        return minutes >= 60 ? `${Math.floor(minutes / 60)}h${minutes % 60 > 0 ? (minutes % 60).toString().padStart(2, '0') : ''}` : `${minutes}min`;
                      })()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Praticiens */}
              {selectedBooking.practitioners && selectedBooking.practitioners.length > 0 && (
                <div className="bg-purple-50 rounded-xl p-4">
                  <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center">
                    <User className="w-4 h-4 mr-2" />
                    Praticien(s)
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedBooking.practitioners.map((p, idx) => (
                      <span key={idx} className="inline-flex items-center px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                        {p.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              {selectedBooking.notes && (
                <div className="bg-amber-50 rounded-xl p-4">
                  <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center">
                    <Lightbulb className="w-4 h-4 mr-2" />
                    Notes
                  </h4>
                  <p className="text-sm text-gray-700 whitespace-pre-line">{selectedBooking.notes}</p>
                </div>
              )}
              
              {/* Buffers et informations service */}
              {selectedBooking.service && (
                <div className="bg-green-50 rounded-xl p-4">
                  <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Détails du service
                  </h4>
                  <div className="space-y-2">
                    {selectedBooking.service.duration_minutes && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-500">Durée prestation :</span>
                        <span className="text-sm text-gray-900 font-semibold">{selectedBooking.service.duration_minutes} min</span>
                      </div>
                    )}
                    {selectedBooking.service.room_type_required && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-500">Type de salle :</span>
                        <span className="text-sm text-gray-900 font-semibold">
                          {selectedBooking.service.room_type_required === 'massage_room' ? '🟠 Massage' : '🔵 Eau/Spa'}
                        </span>
                      </div>
                    )}
                    {(selectedBooking.service.buffer_before_minutes || selectedBooking.service.buffer_after_minutes) && (
                      <div className="pt-2 border-t border-green-200">
                        <span className="text-xs font-medium text-gray-500 block mb-2">Buffers :</span>
                        <div className="flex flex-wrap gap-2">
                          {selectedBooking.service.buffer_before_minutes && (
                            <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 rounded-md text-xs font-medium">
                              ⏪ Avant: {selectedBooking.service.buffer_before_minutes}min
                            </span>
                          )}
                          {selectedBooking.service.buffer_after_minutes && (
                            <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 rounded-md text-xs font-medium">
                              ⏩ Après: {selectedBooking.service.buffer_after_minutes}min
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Informations système */}
              <div className="bg-gray-100 rounded-xl p-4">
                <h4 className="text-sm font-bold text-gray-900 mb-3">Informations système</h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-gray-500">ID Réservation :</span>
                    <p className="text-gray-900 font-mono font-semibold">#{selectedBooking.id}</p>
                  </div>
                  {selectedBooking.service_id && (
                    <div>
                      <span className="text-gray-500">ID Service :</span>
                      <p className="text-gray-900 font-mono font-semibold">#{selectedBooking.service_id}</p>
                    </div>
                  )}
                  {(selectedBooking as any).created_at && (
                    <div>
                      <span className="text-gray-500">Créée le :</span>
                      <p className="text-gray-900 font-semibold">{format(parseISO((selectedBooking as any).created_at), 'dd/MM/yyyy HH:mm', { locale: fr })}</p>
                    </div>
                  )}
                  {(selectedBooking as any).updated_at && (
                    <div>
                      <span className="text-gray-500">Modifiée le :</span>
                      <p className="text-gray-900 font-semibold">{format(parseISO((selectedBooking as any).updated_at), 'dd/MM/yyyy HH:mm', { locale: fr })}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Footer avec boutons */}
            <div className="p-6 bg-gray-50 rounded-b-2xl">
              {/* Avertissement si réservation active */}
              {selectedBooking.status !== 'canceled' && (
                <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex items-start space-x-2">
                    <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-amber-900">Attention</p>
                      <p className="text-xs text-amber-700 mt-1">
                        L'annulation de cette réservation libérera le créneau horaire. 
                        <strong> Aucun remboursement Stripe ne sera effectué automatiquement.</strong>
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center">
                {/* Bouton Annuler la réservation */}
                {selectedBooking.status !== 'canceled' && (
                  <button
                    onClick={() => {
                      deleteBooking(selectedBooking.id);
                      closeModal();
                    }}
                    className="px-4 py-2.5 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition-all shadow-md flex items-center space-x-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span>Annuler la réservation</span>
                  </button>
                )}

                {/* Bouton Fermer */}
                <button
                  onClick={closeModal}
                  className={`px-6 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md ${
                    selectedBooking.status === 'canceled' ? 'w-full' : ''
                  }`}
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingsCalendar;
