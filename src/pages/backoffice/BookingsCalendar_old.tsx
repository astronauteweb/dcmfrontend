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
  X
} from 'lucide-react';
import { backofficeService } from '../../services/backofficeService';

interface Booking {
  id: number;
  service_id: number;
  service?: {
    name: string;
    duration_minutes: number;
    price: number;
    buffer_before_minutes?: number;
    buffer_after_minutes?: number;
  };
  start_time: string;
  end_time: string;
  status: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  notes: string | null;
  created_at: string;
  practitioners: Array<{
    id: number;
    name: string;
  }>;
  room: {
    id: number;
    name: string;
    type: string;
    room_type?: string;
  } | null;
}

const BackofficeBookingsCalendar: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('calendar');
  const [currentWeek, setCurrentWeek] = useState(new Date());

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await backofficeService.getBookings();
      setBookings(response.map(booking => ({
        ...booking,
        notes: booking.notes || null,
        customer_phone: booking.customer_phone || null,
        room: booking.room ? {
          ...booking.room,
          type: booking.room.type || '',
          room_type: booking.room.type
        } : null
      })));
    } catch (err) {
      setError('Erreur lors du chargement des réservations');
      console.error('Error loading bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteBooking = async (id: number) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette réservation ?')) {
      try {
        // TODO: Implement delete in backofficeService
        // await backofficeService.deleteBooking(id);
        setBookings(prev => prev.filter(b => b.id !== id));
      } catch (err) {
        console.error('Error deleting booking:', err);
      }
    }
  };

  // Fonctions utilitaires pour le calendrier
  const getWeekDays = (date: Date) => {
    const start = startOfWeek(date, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  };

  const getBookingsForDate = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return bookings.filter(booking => {
      const bookingDate = format(parseISO(booking.start_time), 'yyyy-MM-dd');
      return bookingDate === dateStr;
    });
  };

  const getTimePosition = (timeStr: string) => {
    const time = new Date(timeStr);
    const hours = time.getHours();
    const minutes = time.getMinutes();
    const totalMinutes = (hours - 8) * 60 + minutes;
    return (totalMinutes / 60) * 64; // 64px par heure
  };

  const getDuration = (startTime: string, endTime: string) => {
    const start = new Date(startTime);
    const end = new Date(endTime);
    return (end.getTime() - start.getTime()) / (1000 * 60); // en minutes
  };

  const formatTime = (timeStr: string) => {
    return format(parseISO(timeStr), 'HH:mm');
  };

  const getRoomTypeColor = (roomType: string) => {
    switch (roomType) {
      case 'massage_room':
        return {
          bg: 'bg-amber-100',
          border: 'border-amber-300',
          text: 'text-amber-800'
        };
      case 'water_room':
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

  const getRoomIcon = (roomType?: string) => {
    if (roomType === 'massage_room') {
      return <User className="w-3 h-3" />;
    } else if (roomType === 'water_room' || roomType === 'spa_bath_room') {
      return <Waves className="w-3 h-3" />;
    }
    return <Sparkles className="w-3 h-3" />;
  };

  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);

  const handleBookingClick = (booking: any) => {
    setSelectedBooking(booking);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedBooking(null);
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
      {/* En-tête avec plus d'espacement */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Réservations</h1>
            <p className="mt-2 text-base text-gray-600">
              Gérez vos réservations et votre planning
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'list' 
                  ? 'bg-white text-gray-900 shadow-sm' 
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
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Grid className="w-4 h-4 inline mr-1" />
              Calendrier
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'calendar' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-4">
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
        </div>
      )}

      {viewMode === 'list' && (
        /* Vue liste */
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Aucune réservation trouvée
            </div>
          ) : (
            bookings.map((booking) => (
              <div key={booking.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {booking.service?.name || `Service #${booking.service_id}`}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {format(parseISO(booking.start_time), 'EEEE d MMMM yyyy', { locale: fr })}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span>{formatTime(booking.start_time)} - {formatTime(booking.end_time)}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span>{booking.customer_name}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span>{booking.customer_email}</span>
                      </div>
                      {booking.customer_phone && (
                        <div className="flex items-center space-x-2">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <span>{booking.customer_phone}</span>
                        </div>
                      )}
                      {booking.room && (
                        <div className="flex items-center space-x-2">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          <span>{booking.room.name}</span>
                        </div>
                      )}
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span>{booking.practitioners.map(p => p.name).join(', ')}</span>
                      </div>
                    </div>

                    {booking.notes && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-700">{booking.notes}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => deleteBooking(booking.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Supprimer la réservation"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {viewMode === 'calendar' && (
        /* Vue calendaire hebdomadaire */
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {/* En-têtes des jours */}
          <div className="grid border-b border-gray-200" style={{ gridTemplateColumns: '80px repeat(7, 1fr)' }}>
            <div className="p-4 bg-gray-50 border-r border-gray-200">
              <div className="text-xs font-medium text-gray-500">Heure</div>
            </div>
            {getWeekDays(currentWeek).map((day, index) => (
              <div key={index} className="p-3 bg-gradient-to-r from-amber-50 to-blue-50 border-r border-gray-200 text-center">
                <div className="text-sm font-semibold text-gray-800">
                  {format(day, 'EEE d', { locale: fr })}
                </div>
                <div className="flex items-center justify-center space-x-2 mt-1">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800">
                    <User className="w-3 h-3 mr-1" />
                    Massage
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                    <Waves className="w-3 h-3 mr-1" />
                    Eau
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Grille horaire */}
          <div className="relative">
            <div className="grid" style={{ gridTemplateColumns: '80px repeat(7, 1fr)' }}>
              {/* Colonne des heures */}
              <div className="border-r border-gray-200">
                {Array.from({ length: 11 }, (_, i) => i + 8).map(hour => (
                  <div key={hour} className="h-16 border-b border-gray-100 p-2 text-xs text-gray-500">
                    {hour}:00
                  </div>
                ))}
              </div>

              {/* Colonnes des jours */}
              {getWeekDays(currentWeek).map((day, dayIndex) => {
                const dayBookings = getBookingsForDate(day);
                
                return (
                  <div key={dayIndex} className="relative border-r border-gray-200 bg-gradient-to-r from-amber-25 to-blue-25">
                    {/* Lignes horaires */}
                    {Array.from({ length: 11 }, (_, i) => i + 8).map(hour => (
                      <div key={hour} className="h-16 border-b border-gray-100"></div>
                    ))}

                    {/* Réservations */}
                    {dayBookings.map((booking) => {
                      const bufferBefore = booking.service?.buffer_before_minutes || 0;
                      const bufferAfter = booking.service?.buffer_after_minutes || 0;
                      
                      // Calculer les positions avec buffers
                      const bookingStart = parseISO(booking.start_time);
                      const bufferStart = new Date(bookingStart.getTime() - bufferBefore * 60000);
                      
                      const topPosition = getTimePosition(bufferStart.toISOString());
                      const serviceDuration = getDuration(booking.start_time, booking.end_time);
                      
                      // Hauteurs relatives des buffers et du service
                      const bufferBeforeHeight = (bufferBefore / 60) * 64;
                      const serviceHeight = (serviceDuration / 60) * 64;
                      const bufferAfterHeight = (bufferAfter / 60) * 64;
                      
                      // Déterminer le type de salle et les couleurs
                      const isWaterRoom = booking.room?.room_type === 'water_room' || 
                                         booking.room?.room_type === 'spa_bath_room' ||
                                         (booking.service?.name && (booking.service.name.toLowerCase().includes('spa') || booking.service.name.toLowerCase().includes('bain')));
                      // Position horizontale selon le type
                      const leftOffset = isWaterRoom ? '50%' : '0%';
                      const width = '48%';
                      const colors = getRoomTypeColor('water_room');

                        return (
                          <div key={booking.id} className="absolute" style={{ top: `${topPosition}px`, left: leftOffset, width }}>
                            {/* Buffer avant */}
                            {bufferBefore > 0 && (
                              <div
                                className={`${colors.bg} opacity-40 border-l-4 ${colors.border} rounded-t-lg mx-1`}
                                style={{ height: `${Math.max(bufferBeforeHeight, 4)}px` }}
                              />
                            )}
                            
                            {/* Réservation principale */}
                            <div
                              className={`${colors.bg} ${colors.border} border-2 ${bufferBefore > 0 ? '' : 'rounded-t-lg'} ${bufferAfter > 0 ? '' : 'rounded-b-lg'} p-3 text-xs overflow-hidden shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer mx-1 relative`}
                              style={{ height: `${Math.max(serviceHeight, 40)}px`, minHeight: '40px' }}
                              onClick={() => {
                                const practitionerNames = booking.practitioners.map(p => p.name).join(', ');
                                const roomInfo = booking.room ? `\nSalle: ${booking.room.name}` : '';
                                const bufferInfo = bufferBefore > 0 || bufferAfter > 0 ? `\nBuffers: ${bufferBefore}min avant, ${bufferAfter}min après` : '';
                                alert(`Réservation #${booking.id}\nClient: ${booking.customer_name}\nService: ${booking.service?.name || `Service #${booking.service_id}`}\nPraticien(s): ${practitionerNames}${roomInfo}\nHeure: ${formatTime(booking.start_time)} - ${formatTime(booking.end_time)}${bufferInfo}`);
                              }}
                            >
                              <div className="flex items-start justify-between mb-2">
                                <div className={`font-semibold ${colors.text} truncate flex-1 text-sm leading-tight`}>
                                  {booking.service?.name || `Service #${booking.service_id}`}
                                </div>
                                {booking.room && (
                                  <div className={`${colors.text} opacity-80 ml-2 flex-shrink-0`}>
                                    {getRoomIcon(booking.room.room_type || booking.room.name)}
                                  </div>
                                )}
                              </div>
                              <div className={`${colors.text} opacity-90 truncate text-xs font-medium mb-1`}>
                                {booking.customer_name}
                              </div>
                              <div className={`${colors.text} opacity-75 text-xs font-mono`}>
                                {formatTime(booking.start_time)}
                              </div>
                            </div>
                            
                            {/* Buffer après */}
                            {bufferAfter > 0 && (
                              <div
                                className={`${colors.bg} opacity-40 border-l-4 ${colors.border} rounded-b-lg mx-1`}
                                style={{ height: `${Math.max(bufferAfterHeight, 4)}px` }}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BackofficeBookingsCalendar;
