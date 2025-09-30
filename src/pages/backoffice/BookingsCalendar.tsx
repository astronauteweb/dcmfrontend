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
  const { user } = useAuth();
  const myPractitionerId = user?.practitioner?.id;

  // Heures de 8h à 18h
  const timeSlots = Array.from({ length: 11 }, (_, i) => {
    const hour = i + 8;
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
    } catch (err) {
      console.error('Error canceling booking:', err);
      alert('❌ Erreur lors de l\'annulation de la réservation');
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
    setCurrentWeek(prev => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
      return newDate;
    });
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
          <div className="flex items-center space-x-4 mt-4 sm:mt-0">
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
          </div>

          {/* Filtres */}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Filtre de praticien */}
            <div>
              <label htmlFor="practitioner-filter" className="block text-sm font-medium text-gray-700">Afficher le planning de :</label>
              <select
                id="practitioner-filter"
                value={selectedPractitioner}
                onChange={(e) => setSelectedPractitioner(e.target.value)}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
              >
                <option value="me">Mon planning</option>
                <option value="all">Tous les plannings</option>
                {practitioners.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            {/* Filtre de statut */}
            <div>
              <label htmlFor="status-filter" className="block text-sm font-medium text-gray-700">
                <Filter className="w-4 h-4 inline mr-1" />
                Filtrer par statut :
              </label>
              <select
                id="status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
              >
                <option value="active">Réservations actives</option>
                <option value="all">Tous les statuts</option>
                <option value="confirmed">Confirmées uniquement</option>
                <option value="pending_hold">En attente uniquement</option>
                <option value="canceled">Annulées uniquement</option>
              </select>
            </div>

            {/* Filtre temporel (uniquement pour la vue liste) */}
            {viewMode === 'list' && (
              <div>
                <label htmlFor="date-filter" className="block text-sm font-medium text-gray-700">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Filtrer par période :
                </label>
                <select
                  id="date-filter"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                >
                  <option value="all">Toutes les dates</option>
                  <option value="today">Aujourd'hui</option>
                  <option value="week">Cette semaine</option>
                  <option value="upcoming">À venir</option>
                </select>
              </div>
            )}
          </div>

        </div>
      </div>

      {viewMode === 'calendar' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {/* Sélecteur de vue Semaine/Jour */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCalendarView('week')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  calendarView === 'week'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                Semaine
              </button>
              <button
                onClick={() => setCalendarView('day')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  calendarView === 'day'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                Jour
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => {
                if (calendarView === 'week') {
                  navigateWeek('prev');
                } else {
                  setSelectedDate(prev => {
                    const newDate = new Date(prev);
                    newDate.setDate(newDate.getDate() - 1);
                    return newDate;
                  });
                }
              }}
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
              onClick={() => {
                if (calendarView === 'week') {
                  navigateWeek('next');
                } else {
                  setSelectedDate(prev => {
                    const newDate = new Date(prev);
                    newDate.setDate(newDate.getDate() + 1);
                    return newDate;
                  });
                }
              }}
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

                    // Calculer la hauteur nécessaire selon le nombre de réservations
                    const cellHeight = Math.max(60, 50 + Math.max(0, timeSlotBookings.length - 1) * 50);
                    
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
                          
                          // Position verticale
                          const topOffset = 4 + (index * 50);
                          
                          return (
                            <div
                              key={booking.id}
                              onClick={() => openModal(booking)}
                              className={`absolute cursor-pointer rounded-lg p-2 shadow-md hover:shadow-lg transition-all duration-200 ${
                                colors.bg
                              } ${colors.border} border-2 ${
                                hasConflict ? 'ring-2 ring-red-400 border-red-400' : ''
                              }`}
                              style={{
                                left: '4px',
                                right: '4px',
                                top: `${topOffset}px`,
                                height: '44px',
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
                                {isMine && (
                                  <div className="bg-gradient-to-r from-pink-500 to-rose-500 text-white text-[8px] px-2 py-0.5 rounded-full font-bold shadow-lg ring-2 ring-pink-200">
                                    ✨ MOI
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
                                  <div className={`text-xs font-bold ${colors.text} truncate`}>
                                    {booking.service?.name || `Service #${booking.service_id}`}
                                  </div>
                                  <div className="text-[10px] text-gray-600 truncate">
                                    {booking.client_name || booking.customer_name}
                                  </div>
                                </div>
                                <div className="flex flex-col items-end ml-2">
                                  <div className="text-[9px] text-gray-500 font-mono">
                                    {format(parseISO(booking.start_time), 'HH:mm')}
                                  </div>
                                  <div className={`text-[8px] px-1 py-0.5 rounded mt-0.5 ${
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

          {/* Vue Jour - Optimisée pour mobile */}
          {calendarView === 'day' && (
            <div className="bg-gray-50 rounded-lg">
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
                              
                              return (
                                <div
                                  key={booking.id}
                                  onClick={() => openModal(booking)}
                                  className={`${colors.bg} ${colors.border} border-2 rounded-lg p-3 cursor-pointer hover:shadow-md transition-shadow`}
                                >
                                  <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                      <div className={`text-sm font-bold ${colors.text}`}>
                                        {booking.service?.name || `Service #${booking.service_id}`}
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
                                      {isMine && (
                                        <div className="bg-gradient-to-r from-pink-500 to-rose-500 text-white text-[8px] px-2 py-0.5 rounded-full font-bold shadow-lg ring-2 ring-pink-200">
                                          ✨ MOI
                                        </div>
                                      )}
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={closeModal}>
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Détails de la réservation</h3>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <span className="text-sm font-medium text-gray-500">Service</span>
                <p className="text-gray-900">{selectedBooking.service?.name || `Service #${selectedBooking.service_id}`}</p>
              </div>
              
              <div>
                <span className="text-sm font-medium text-gray-500">Client</span>
                <p className="text-gray-900">{selectedBooking.client_name || selectedBooking.customer_name}</p>
                <p className="text-sm text-gray-600">{selectedBooking.customer_email}</p>
                {selectedBooking.customer_phone && (
                  <p className="text-sm text-gray-600">{selectedBooking.customer_phone}</p>
                )}
              </div>
              
              <div>
                <span className="text-sm font-medium text-gray-500">Date et heure</span>
                <p className="text-gray-900">
                  {formatDate(selectedBooking.start_time)} de {formatTime(selectedBooking.start_time)} à {formatTime(selectedBooking.end_time)}
                </p>
              </div>
              
              {selectedBooking.practitioners && selectedBooking.practitioners.length > 0 && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Praticien(s)</span>
                  <p className="text-gray-900">{selectedBooking.practitioners.map(p => p.name).join(', ')}</p>
                </div>
              )}
              
              {selectedBooking.notes && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Notes</span>
                  <p className="text-gray-900 whitespace-pre-line">{selectedBooking.notes}</p>
                </div>
              )}
              
              {selectedBooking.service && (selectedBooking.service.buffer_before_minutes || selectedBooking.service.buffer_after_minutes) && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Buffers</span>
                  <div className="flex space-x-2">
                    {selectedBooking.service.buffer_before_minutes && (
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                        Avant: {selectedBooking.service.buffer_before_minutes}min
                      </span>
                    )}
                    {selectedBooking.service.buffer_after_minutes && (
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                        Après: {selectedBooking.service.buffer_after_minutes}min
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <div className="mt-6 flex justify-end">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingsCalendar;
