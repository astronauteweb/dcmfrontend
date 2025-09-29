import React, { useState, useEffect } from 'react';
import { format, startOfWeek, addDays, parseISO } from 'date-fns';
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
  Lightbulb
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
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette réservation ?')) {
      return;
    }

    try {
      // TODO: Implémenter la suppression côté backend
      setBookings(prev => prev.filter(b => b.id !== bookingId));
    } catch (err) {
      console.error('Error deleting booking:', err);
      alert('Erreur lors de la suppression de la réservation');
    }
  };

  const getWeekDays = (date: Date) => {
    const start = startOfWeek(date, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  };

  const getBookingsForDay = (dayKey: string) => {
    return bookings.filter(booking => {
      const bookingDate = format(parseISO(booking.start_time), 'yyyy-MM-dd');
      return bookingDate === dayKey;
    });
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

  const getBookingColors = (roomType?: string) => {
    switch (roomType) {
      case 'massage_room':
        return {
          bg: 'bg-amber-100',
          border: 'border-amber-300',
          text: 'text-amber-800'
        };
      case 'spa_bath_room':
        return {
          bg: 'bg-blue-100',
          border: 'border-blue-300',
          text: 'text-blue-800'
        };
      default:
        return {
          bg: 'bg-gray-100',
          border: 'border-gray-300',
          text: 'text-gray-800'
        };
    }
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

          {/* Filtre de praticien */}
          <div className="mt-4">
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

        </div>
      </div>

      {viewMode === 'calendar' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => navigateWeek('prev')}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-lg font-semibold text-gray-900">
              Semaine du {format(startOfWeek(currentWeek, { weekStartsOn: 1 }), 'd MMMM yyyy', { locale: fr })}
            </span>
            <button
              onClick={() => navigateWeek('next')}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Calendrier responsive */}
          <div className="bg-gray-50 rounded-lg overflow-x-auto">
            <div className="min-w-[800px]">
              {/* En-têtes des jours */}
              <div className="grid border-b border-gray-200" style={{ gridTemplateColumns: '80px repeat(7, minmax(120px, 1fr))' }}>
                <div className="p-4 bg-gray-50 border-r border-gray-200">
                  <div className="text-xs font-medium text-gray-500">Heure</div>
                </div>
                {getWeekDays(currentWeek).map((day, index) => (
                  <div key={index} className="p-3 bg-gradient-to-r from-amber-50 to-blue-50 border-r border-gray-200 text-center">
                    <div className="text-sm font-semibold text-gray-800">
                      {format(day, 'EEE d', { locale: fr })}
                    </div>
                    <div className="flex items-center justify-center space-x-1 mt-1 flex-wrap">
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800">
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
                    
                    return (
                      <div key={dayIndex} className="relative border-r border-gray-200 min-h-[60px] bg-white hover:bg-gray-50">
                        {dayBookings.map((booking) => {
                          const bookingStart = parseISO(booking.start_time);
                          const bookingHour = format(bookingStart, 'HH:mm');
                          
                          if (bookingHour === time) {
                            const roomType = booking.service?.room_type_required;
                            // Détecter le type de salle selon les enum du backend
                            const isWaterRoom = roomType === 'spa_bath_room';
                            const colors = getBookingColors(roomType);
                            const isMine = selectedPractitioner === 'all' && myPractitionerId && booking.practitioners?.some(p => p.id === myPractitionerId);
                            
                            
                            return (
                              <div
                                key={booking.id}
                                onClick={() => openModal(booking)}
                                className={`absolute top-1 cursor-pointer rounded-md p-2 shadow-sm hover:shadow-md transition-all duration-200 ${
                                  colors.bg
                                } ${colors.border} border ${isMine ? 'ring-2 ring-pink-500 ring-offset-1' : ''}`}
                                style={{
                                  left: isWaterRoom ? '50%' : '2px',
                                  width: 'calc(50% - 4px)',
                                  zIndex: isMine ? 20 : 10
                                }}
                              >
                                {booking.notes && (
                                  <div className="absolute bottom-1 right-1 flex items-center">
                                    <Lightbulb className="w-3 h-3 text-amber-600" aria-hidden="true" />
                                    <span className="sr-only">Notes présentes</span>
                                  </div>
                                )}
                                <div className={`text-xs font-medium ${colors.text} truncate`}>
                                  <span className="hidden sm:inline">{booking.service?.name || `Service #${booking.service_id}`}</span>
                                  <span className="sm:hidden">{(booking.service?.name || `S#${booking.service_id}`).substring(0, 8)}...</span>
                                </div>
                                <div className="text-xs text-gray-600 mt-1 truncate">
                                  <span className="hidden sm:inline">{booking.client_name || booking.customer_name}</span>
                                  <span className="sm:hidden">{(booking.client_name || booking.customer_name).substring(0, 6)}...</span>
                                </div>
                                <div className="text-xs text-gray-500">
                                  {format(parseISO(booking.start_time), 'HH:mm')}
                                </div>
                                {isMine && (
                                  <div className="absolute -top-2 -right-2 bg-pink-500 text-white text-[10px] px-1 py-0.5 rounded">
                                    Moi
                                  </div>
                                )}
                              </div>
                            );
                          }
                          return null;
                        })}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {viewMode === 'list' && (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Aucune réservation trouvée
            </div>
          ) : (
            bookings.map((booking) => {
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
