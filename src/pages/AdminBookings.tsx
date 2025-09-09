import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, MapPin, Phone, Mail, Trash2, CheckCircle, XCircle, ChevronLeft, ChevronRight, Grid, List, Waves, Sparkles } from 'lucide-react';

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
  customer_phone: string;
  practitioners: Array<{
    id: number;
    name: string;
  }>;
  room?: {
    id: number;
    name: string;
    room_type?: string;
  };
}

const AdminBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [currentWeek, setCurrentWeek] = useState(new Date());

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      const [bookingsResponse, servicesResponse, roomsResponse] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_BASE_URL}/api/bookings`),
        fetch(`${import.meta.env.VITE_API_BASE_URL}/api/services`),
        fetch(`${import.meta.env.VITE_API_BASE_URL}/api/rooms`)
      ]);
      
      if (!bookingsResponse.ok || !servicesResponse.ok) {
        throw new Error('Erreur lors du chargement des données');
      }
      
      const [bookingsData, servicesData, roomsData] = await Promise.all([
        bookingsResponse.json(),
        servicesResponse.json(),
        roomsResponse.ok ? roomsResponse.json() : []
      ]);
      
      console.log('Bookings data received:', bookingsData);
      console.log('Services data received:', servicesData);
      console.log('Rooms data received:', roomsData);
      
      // Créer des maps pour un accès rapide
      const servicesMap = new Map();
      const roomsMap = new Map();
      
      if (Array.isArray(servicesData)) {
        servicesData.forEach(service => {
          servicesMap.set(service.id, service);
        });
      }
      
      if (Array.isArray(roomsData)) {
        roomsData.forEach(room => {
          roomsMap.set(room.id, room);
        });
      }
      
      // Valider et enrichir les données reçues
      const validBookings = Array.isArray(bookingsData) ? bookingsData.filter(booking => {
        if (!booking || typeof booking !== 'object') return false;
        if (!booking.start_time || !booking.end_time) {
          console.warn('Booking with invalid datetime:', booking);
          return false;
        }
        
        // Enrichir avec les données du service
        const service = servicesMap.get(booking.service_id);
        if (service) {
          booking.service = {
            name: service.name,
            duration_minutes: service.duration_minutes,
            price: service.price,
            room_id: service.room_id,
            buffer_before_minutes: service.buffer_before_minutes || 0,
            buffer_after_minutes: service.buffer_after_minutes || 0
          };
          
          // Enrichir avec les données de la salle via room_type_required
          if (service.room_type_required) {
            // Chercher une salle correspondant au type requis
            const matchingRoom = Array.from(roomsMap.values()).find(room => 
              room.room_type === service.room_type_required
            );
            if (matchingRoom) {
              booking.room = {
                id: matchingRoom.id,
                name: matchingRoom.name,
                room_type: matchingRoom.room_type
              };
            } else {
              // Fallback: créer une salle virtuelle basée sur le type
              booking.room = {
                id: 0,
                name: service.room_type_required.replace('_', ' '),
                room_type: service.room_type_required
              };
            }
          }
        }
        
        return true;
      }) : [];
      
      setBookings(validBookings);
    } catch (err) {
      console.error('Error fetching bookings:', err);
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const deleteBooking = async (bookingId: number) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette réservation ?')) {
      return;
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/${bookingId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression');
      }

      // Recharger les réservations
      fetchBookings();
    } catch (err) {
      alert('Erreur lors de la suppression: ' + (err instanceof Error ? err.message : 'Erreur inconnue'));
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const filteredBookings = bookings.filter(booking => {
    try {
      if (!booking.start_time) return false;
      const bookingDate = new Date(booking.start_time);
      if (isNaN(bookingDate.getTime())) return false;
      return bookingDate.toISOString().split('T')[0] === selectedDate;
    } catch (error) {
      console.error('Error parsing booking date:', booking.start_time, error);
      return false;
    }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return 'text-green-600 bg-green-100';
      case 'PENDING_HOLD':
        return 'text-yellow-600 bg-yellow-100';
      case 'CANCELED':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return <CheckCircle size={16} />;
      case 'CANCELED':
        return <XCircle size={16} />;
      default:
        return <Clock size={16} />;
    }
  };

  const formatTime = (datetime: string) => {
    try {
      if (!datetime) return '--:--';
      const date = new Date(datetime);
      if (isNaN(date.getTime())) return '--:--';
      return date.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.error('Error formatting time:', datetime, error);
      return '--:--';
    }
  };

  // Fonctions utilitaires pour la vue calendaire
  const getWeekDays = (date: Date) => {
    const week = [];
    const startOfWeek = new Date(date);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); // Lundi = début de semaine
    startOfWeek.setDate(diff);

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      week.push(day);
    }
    return week;
  };

  const getBookingsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return bookings.filter(booking => {
      try {
        if (!booking.start_time) return false;
        const bookingDate = new Date(booking.start_time);
        return bookingDate.toISOString().split('T')[0] === dateStr;
      } catch {
        return false;
      }
    });
  };

  const getTimePosition = (time: string) => {
    try {
      const date = new Date(time);
      const hours = date.getHours();
      const minutes = date.getMinutes();
      // Position en pixels depuis 8h00 (chaque heure = 64px)
      const totalMinutes = (hours - 8) * 60 + minutes;
      return (totalMinutes / 60) * 64; // 64px par heure
    } catch {
      return 0;
    }
  };

  const getDuration = (startTime: string, endTime: string) => {
    try {
      const start = new Date(startTime);
      const end = new Date(endTime);
      return (end.getTime() - start.getTime()) / (1000 * 60); // minutes
    } catch {
      return 45; // durée par défaut
    }
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newWeek = new Date(currentWeek);
    newWeek.setDate(currentWeek.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentWeek(newWeek);
  };

  // Couleurs par type de salle
  const getRoomTypeColor = (roomType: string) => {
    switch (roomType) {
      case 'massage_room':
        return { bg: 'bg-amber-100', border: 'border-amber-300', text: 'text-amber-800' }; // Beige sable
      case 'water_room':
      case 'bath_room':
        return { bg: 'bg-blue-100', border: 'border-blue-300', text: 'text-blue-800' }; // Bleu
      default:
        return { bg: 'bg-gray-100', border: 'border-gray-300', text: 'text-gray-800' };
    }
  };

  // Icône de salle basée sur le type de salle
  const getRoomIcon = (roomType: string) => {
    if (!roomType) return null;
    
    switch (roomType) {
      case 'massage_room':
        return <Sparkles size={12} className="inline" />;
      case 'water_room':
      case 'bath_room':
        return <Waves size={12} className="inline" />;
      default:
        return <MapPin size={12} className="inline" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F7D9D9] mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des réservations...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={fetchBookings}
            className="bg-[#F7D9D9] text-gray-800 px-4 py-2 rounded-lg hover:bg-[#F7D9D9]/80 transition-colors"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-playfair font-bold text-gray-800 mb-2">
            Gestion des Réservations
          </h1>
          <p className="text-gray-600">
            Vue d'ensemble des réservations - Écran temporaire pour les tests
          </p>
        </div>

        {/* Filters and View Toggle */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            {/* View Mode Toggle */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  viewMode === 'list' 
                    ? 'bg-[#F7D9D9] text-gray-800' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <List size={16} />
                Liste
              </button>
              <button
                onClick={() => setViewMode('calendar')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  viewMode === 'calendar' 
                    ? 'bg-[#F7D9D9] text-gray-800' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Grid size={16} />
                Calendrier
              </button>
            </div>

            {/* Date Controls */}
            {viewMode === 'list' ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Calendar size={20} className="text-gray-500" />
                  <label htmlFor="date-filter" className="text-sm font-medium text-gray-700">
                    Date :
                  </label>
                </div>
                <input
                  id="date-filter"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#F7D9D9] focus:border-transparent"
                />
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <button
                  onClick={() => navigateWeek('prev')}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
                <div className="text-sm font-medium text-gray-700 min-w-[200px] text-center">
                  Semaine du {getWeekDays(currentWeek)[0].toLocaleDateString('fr-FR', { 
                    day: 'numeric', 
                    month: 'long',
                    year: 'numeric'
                  })}
                </div>
                <button
                  onClick={() => navigateWeek('next')}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
            
            <div className="flex items-center gap-4">
              {viewMode === 'list' && (
                <span className="text-sm text-gray-600">
                  {filteredBookings.length} réservation{filteredBookings.length !== 1 ? 's' : ''}
                </span>
              )}
              <button
                onClick={fetchBookings}
                className="bg-[#F7D9D9] text-gray-800 px-4 py-2 rounded-lg hover:bg-[#F7D9D9]/80 transition-colors text-sm font-medium"
              >
                Actualiser
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {viewMode === 'list' ? (
          /* Liste des réservations */
          <div className="space-y-4">
            {filteredBookings.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm p-8 text-center">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">Aucune réservation pour cette date</p>
                <p className="text-sm text-gray-500">
                  Sélectionnez une autre date ou vérifiez les réservations existantes
                </p>
              </div>
            ) : (
              filteredBookings.map((booking) => (
                <div key={booking.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      {/* Booking Info */}
                      <div className="flex-1">
                        <div className="flex items-start gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-semibold text-gray-800">
                                {booking.service?.name || `Service #${booking.service_id}`}
                              </h3>
                              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                                {getStatusIcon(booking.status)}
                                {booking.status}
                              </span>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm text-gray-600">
                              <div className="flex items-center gap-2">
                                <Clock size={16} />
                                <span>
                                  {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
                                </span>
                              </div>
                              
                              <div className="flex items-center gap-2">
                                <User size={16} />
                                <span>{booking.customer_name}</span>
                              </div>
                              
                              {booking.customer_phone && (
                                <div className="flex items-center gap-2">
                                  <Phone size={16} />
                                  <span>{booking.customer_phone}</span>
                                </div>
                              )}
                              
                              {booking.customer_email && (
                                <div className="flex items-center gap-2">
                                  <Mail size={16} />
                                  <span>{booking.customer_email}</span>
                                </div>
                              )}
                              
                              {booking.practitioners.length > 0 && (
                                <div className="flex items-center gap-2">
                                  <User size={16} />
                                  <span>
                                    Praticien{booking.practitioners.length > 1 ? 's' : ''}: {' '}
                                    {booking.practitioners.map(p => p.name).join(', ')}
                                  </span>
                                </div>
                              )}
                              
                              {booking.room && (
                                <div className="flex items-center gap-2">
                                  <MapPin size={16} />
                                  <span>{booking.room.name}</span>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <div className="text-lg font-semibold text-gray-800 mb-1">
                              {booking.service?.price ? `${(booking.service.price / 100).toFixed(2)}€` : 'Prix N/A'}
                            </div>
                            <div className="text-sm text-gray-500">
                              {booking.service?.duration_minutes ? `${booking.service.duration_minutes} min` : 'Durée N/A'}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Actions */}
                      <div className="flex items-center gap-2">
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
                </div>
              ))
            )}
          </div>
        ) : (
          /* Vue calendaire hebdomadaire */
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            {/* En-têtes des jours fusionnés */}
            <div className="grid border-b border-gray-200" style={{ gridTemplateColumns: '80px repeat(7, 2fr)' }}>
              <div className="p-4 bg-gray-50 border-r border-gray-200">
                <div className="text-xs font-medium text-gray-500">Heure</div>
              </div>
              {getWeekDays(currentWeek).map((day, index) => (
                <div key={index} className="p-4 bg-gray-50 border-r border-gray-200 last:border-r-0 text-center">
                  <div className="text-sm font-semibold text-gray-800">
                    {day.toLocaleDateString('fr-FR', { weekday: 'long' })} {day.getDate()}
                  </div>
                </div>
              ))}
            </div>

            {/* Grille horaire */}
            <div className="relative">
              <div className="grid" style={{ gridTemplateColumns: '80px repeat(14, 1fr)' }}>
                {/* Colonne des heures */}
                <div className="border-r border-gray-200">
                  {Array.from({ length: 11 }, (_, i) => i + 8).map(hour => (
                    <div key={hour} className="h-16 border-b border-gray-100 p-2 text-xs text-gray-500">
                      {hour}:00
                    </div>
                  ))}
                </div>

                {/* Colonnes des jours (2 par jour: massage + eau) */}
                {getWeekDays(currentWeek).map((day, dayIndex) => {
                  const dayBookings = getBookingsForDate(day);
                  const massageBookings = dayBookings.filter(booking => {
                    // Si le service contient "spa", c'est TOUJOURS salle eau, même avec "massage"
                    if (booking.service?.name && (booking.service.name.toLowerCase().includes('spa') || booking.service.name.toLowerCase().includes('bain'))) {
                      return false;
                    }
                    // Sinon, vérifier room_type ou nom du service pour massage pur
                    return booking.room?.room_type === 'massage_room' || 
                           (booking.service?.name && booking.service.name.toLowerCase().includes('massage'));
                  });
                  
                  const waterBookings = dayBookings.filter(booking => 
                    booking.room?.room_type === 'water_room' || 
                    booking.room?.room_type === 'bath_room' ||
                    (booking.service?.name && (booking.service.name.toLowerCase().includes('spa') || booking.service.name.toLowerCase().includes('bain')))
                  );

                  return (
                    <React.Fragment key={dayIndex}>
                      {/* Colonne Massage */}
                      <div className="relative border-r border-gray-200 bg-amber-25">
                        {/* Lignes horaires */}
                        {Array.from({ length: 11 }, (_, i) => i + 8).map(hour => (
                          <div key={hour} className="h-16 border-b border-gray-100"></div>
                        ))}

                        {/* Réservations massage */}
                        {massageBookings.map((booking) => {
                          const bufferBefore = booking.service?.buffer_before_minutes || 0;
                          const bufferAfter = booking.service?.buffer_after_minutes || 0;
                          
                          // Calculer les positions avec buffers
                          const bookingStart = new Date(booking.start_time);
                          const bufferStart = new Date(bookingStart.getTime() - bufferBefore * 60000);
                          
                          const topPosition = getTimePosition(bufferStart.toISOString());
                          const serviceDuration = getDuration(booking.start_time, booking.end_time);
                          
                          // Hauteurs relatives des buffers et du service
                          const bufferBeforeHeight = (bufferBefore / 60) * 64;
                          const serviceHeight = (serviceDuration / 60) * 64;
                          const bufferAfterHeight = (bufferAfter / 60) * 64;
                          
                          // Couleurs pour massage (beige sable)
                          const colors = getRoomTypeColor('massage_room');

                          return (
                            <div key={booking.id} className="absolute left-1 right-1" style={{ top: `${topPosition}px` }}>
                              {/* Buffer avant */}
                              {bufferBefore > 0 && (
                                <div
                                  className={`${colors.bg} opacity-40 border-l-2 ${colors.border} rounded-t-lg`}
                                  style={{ height: `${Math.max(bufferBeforeHeight, 2)}px` }}
                                />
                              )}
                              
                              {/* Réservation principale */}
                              <div
                                className={`${colors.bg} ${colors.border} border ${bufferBefore > 0 ? '' : 'rounded-t-lg'} ${bufferAfter > 0 ? '' : 'rounded-b-lg'} p-2 text-xs overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer`}
                                style={{ height: `${Math.max(serviceHeight, 32)}px` }}
                                onClick={() => {
                                  const practitionerNames = booking.practitioners.map(p => p.name).join(', ');
                                  const roomInfo = booking.room ? `\nSalle: ${booking.room.name}` : '';
                                  const bufferInfo = bufferBefore > 0 || bufferAfter > 0 ? `\nBuffers: ${bufferBefore}min avant, ${bufferAfter}min après` : '';
                                  alert(`Réservation #${booking.id}\nClient: ${booking.customer_name}\nService: ${booking.service?.name || `Service #${booking.service_id}`}\nPraticien(s): ${practitionerNames}${roomInfo}\nHeure: ${formatTime(booking.start_time)} - ${formatTime(booking.end_time)}${bufferInfo}`);
                                }}
                              >
                                <div className="flex items-center justify-between mb-1">
                                  <div className={`font-medium ${colors.text} truncate flex-1`}>
                                    {booking.service?.name || `Service #${booking.service_id}`}
                                  </div>
                                  {booking.room && (
                                    <div className={`${colors.text} opacity-80 ml-2`}>
                                      {getRoomIcon(booking.room.room_type || booking.room.name)}
                                    </div>
                                  )}
                                </div>
                                <div className={`${colors.text} opacity-80 truncate text-xs`}>
                                  {booking.customer_name}
                                </div>
                                <div className={`${colors.text} opacity-70 text-xs mt-1`}>
                                  {formatTime(booking.start_time)}
                                </div>
                              </div>
                              
                              {/* Buffer après */}
                              {bufferAfter > 0 && (
                                <div
                                  className={`${colors.bg} opacity-40 border-l-2 ${colors.border} rounded-b-lg`}
                                  style={{ height: `${Math.max(bufferAfterHeight, 2)}px` }}
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Colonne Eau */}
                      <div className="relative border-r border-gray-200 bg-blue-25">
                        {/* Lignes horaires */}
                        {Array.from({ length: 11 }, (_, i) => i + 8).map(hour => (
                          <div key={hour} className="h-16 border-b border-gray-100"></div>
                        ))}

                        {/* Réservations eau */}
                        {waterBookings.map((booking) => {
                          const bufferBefore = booking.service?.buffer_before_minutes || 0;
                          const bufferAfter = booking.service?.buffer_after_minutes || 0;
                          
                          // Calculer les positions avec buffers
                          const bookingStart = new Date(booking.start_time);
                          const bufferStart = new Date(bookingStart.getTime() - bufferBefore * 60000);
                          
                          const topPosition = getTimePosition(bufferStart.toISOString());
                          const serviceDuration = getDuration(booking.start_time, booking.end_time);
                          
                          // Hauteurs relatives des buffers et du service
                          const bufferBeforeHeight = (bufferBefore / 60) * 64;
                          const serviceHeight = (serviceDuration / 60) * 64;
                          const bufferAfterHeight = (bufferAfter / 60) * 64;
                          
                          // Couleurs pour eau (bleu)
                          const colors = getRoomTypeColor('water_room');

                          return (
                            <div key={booking.id} className="absolute left-1 right-1" style={{ top: `${topPosition}px` }}>
                              {/* Buffer avant */}
                              {bufferBefore > 0 && (
                                <div
                                  className={`${colors.bg} opacity-40 border-l-2 ${colors.border} rounded-t-lg`}
                                  style={{ height: `${Math.max(bufferBeforeHeight, 2)}px` }}
                                />
                              )}
                              
                              {/* Réservation principale */}
                              <div
                                className={`${colors.bg} ${colors.border} border ${bufferBefore > 0 ? '' : 'rounded-t-lg'} ${bufferAfter > 0 ? '' : 'rounded-b-lg'} p-2 text-xs overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer`}
                                style={{ height: `${Math.max(serviceHeight, 32)}px` }}
                                onClick={() => {
                                  const practitionerNames = booking.practitioners.map(p => p.name).join(', ');
                                  const roomInfo = booking.room ? `\nSalle: ${booking.room.name}` : '';
                                  const bufferInfo = bufferBefore > 0 || bufferAfter > 0 ? `\nBuffers: ${bufferBefore}min avant, ${bufferAfter}min après` : '';
                                  alert(`Réservation #${booking.id}\nClient: ${booking.customer_name}\nService: ${booking.service?.name || `Service #${booking.service_id}`}\nPraticien(s): ${practitionerNames}${roomInfo}\nHeure: ${formatTime(booking.start_time)} - ${formatTime(booking.end_time)}${bufferInfo}`);
                                }}
                              >
                                <div className="flex items-center justify-between mb-1">
                                  <div className={`font-medium ${colors.text} truncate flex-1`}>
                                    {booking.service?.name || `Service #${booking.service_id}`}
                                  </div>
                                  {booking.room && (
                                    <div className={`${colors.text} opacity-80 ml-2`}>
                                      {getRoomIcon(booking.room.room_type || booking.room.name)}
                                    </div>
                                  )}
                                </div>
                                <div className={`${colors.text} opacity-80 truncate text-xs`}>
                                  {booking.customer_name}
                                </div>
                                <div className={`${colors.text} opacity-70 text-xs mt-1`}>
                                  {formatTime(booking.start_time)}
                                </div>
                              </div>
                              
                              {/* Buffer après */}
                              {bufferAfter > 0 && (
                                <div
                                  className={`${colors.bg} opacity-40 border-l-2 ${colors.border} rounded-b-lg`}
                                  style={{ height: `${Math.max(bufferAfterHeight, 2)}px` }}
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
    </div>
  );
};

export default AdminBookings;
