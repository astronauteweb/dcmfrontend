import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, MapPin, Phone, Mail, Trash2, Eye, AlertTriangle, Search, Filter, X, Plus } from 'lucide-react';
import { format, parseISO, startOfWeek, addDays, endOfWeek } from 'date-fns';
import { fr } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';
import { backofficeService, BookingResponse } from '../../services/backofficeService';
import { CreateBookingForm } from '../../components/backoffice/CreateBookingForm';


const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'confirmed': return 'bg-green-100 text-green-800';
    case 'pending': return 'bg-yellow-100 text-yellow-800';
    case 'canceled': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStatusLabel = (status: string) => {
  switch (status.toLowerCase()) {
    case 'confirmed': return 'Confirmée';
    case 'pending': return 'En attente';
    case 'canceled': return 'Annulée';
    default: return status;
  }
};

interface BookingCardProps {
  booking: BookingResponse;
  onViewDetails: (booking: BookingResponse) => void;
  onCancel: (bookingId: number, reason?: string) => void;
}

const BookingCard: React.FC<BookingCardProps> = ({ 
  booking, 
  onViewDetails, 
  onCancel 
}) => {
  const startTime = parseISO(booking.start_time);
  const endTime = parseISO(booking.end_time);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-900">
              {booking.customer_name}
            </h3>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
              {getStatusLabel(booking.status)}
            </span>
          </div>
          
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span className="font-medium text-gray-700">
                {format(startTime, 'EEEE d MMMM yyyy', { locale: fr })}
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>
                {format(startTime, 'HH:mm')} à {format(endTime, 'HH:mm')}
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              <span>
                {booking.practitioners.map(p => p.name).join(', ')}
              </span>
            </div>
            
            {booking.room && (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>{booking.room.name}</span>
              </div>
            )}
            
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              <span>{booking.customer_email}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4" />
              <span>{booking.customer_phone}</span>
            </div>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => onViewDetails(booking)}
            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Voir les détails"
          >
            <Eye className="w-4 h-4" />
          </button>
          
          {booking.status.toLowerCase() !== 'canceled' && (
            <button
              onClick={() => {
                if (window.confirm('Êtes-vous sûr de vouloir annuler cette réservation ? Le créneau sera libéré et redeviendra disponible.')) {
                  const reason = prompt('Raison de l\'annulation (optionnel):');
                  if (reason !== null) {
                    onCancel(booking.id, reason || undefined);
                  }
                }
              }}
              className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Annuler la réservation"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      
      {booking.notes && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-700">{booking.notes}</p>
        </div>
      )}
    </motion.div>
  );
};

export const BackofficeBookings: React.FC = () => {
  const [bookings, setBookings] = useState<BookingResponse[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<BookingResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('active');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [selectedBooking, setSelectedBooking] = useState<BookingResponse | null>(null);
  const [practitioners, setPractitioners] = useState<Array<{id: number, name: string}>>([]);
  const [selectedPractitioner, setSelectedPractitioner] = useState<string>('me');
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    loadPractitioners();
    loadBookings();
  }, []);

  useEffect(() => {
    loadBookings();
  }, [selectedPractitioner]);

  useEffect(() => {
    filterBookings();
  }, [bookings, searchTerm, statusFilter, dateFilter]);

  const loadPractitioners = async () => {
    try {
      const data = await backofficeService.getPractitioners();
      setPractitioners(data);
    } catch (error) {
      console.error('Failed to load practitioners:', error);
    }
  };

  const loadBookings = async (startDate?: string, endDate?: string) => {
    try {
      setIsLoading(true);
      setError(null);
      
      let practitionerIds: number[] = [];
      let includeAll = false;
      
      if (selectedPractitioner === 'all') {
        includeAll = true;
      } else if (selectedPractitioner !== 'me') {
        practitionerIds = [parseInt(selectedPractitioner, 10)];
      }
      
      const data = await backofficeService.getBookings(practitionerIds, startDate, endDate, includeAll);
      setBookings(data);
    } catch (error) {
      console.error('Failed to load bookings:', error);
      setError(error instanceof Error ? error.message : 'Erreur de chargement');
    } finally {
      setIsLoading(false);
    }
  };

  const filterBookings = () => {
    let filtered = [...bookings];

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(booking =>
        booking.customer_name.toLowerCase().includes(term) ||
        booking.customer_email.toLowerCase().includes(term) ||
        (booking.customer_phone || '').includes(term)
      );
    }

    // Filter by status
    if (statusFilter === 'active') {
      // Par défaut, afficher uniquement les réservations actives (non annulées)
      filtered = filtered.filter(booking => 
        booking.status.toLowerCase() !== 'canceled'
      );
    } else if (statusFilter !== 'all') {
      filtered = filtered.filter(booking => 
        booking.status.toLowerCase() === statusFilter
      );
    }

    // Filter by date
    if (dateFilter !== 'all') {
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

    setFilteredBookings(filtered);
  };

  const handleUpdateNotes = async (bookingId: number, notes: string) => {
    try {
      await backofficeService.updateBookingNotes(bookingId, notes);
      // Reload bookings to get updated data
      await loadBookings();
    } catch (error) {
      console.error('Failed to update notes:', error);
      alert('Erreur lors de la mise à jour des notes');
    }
  };

  const handleCancelBooking = async (bookingId: number, reason?: string) => {
    try {
      await backofficeService.cancelBooking(bookingId, reason);
      
      // Afficher un message de confirmation
      alert('✅ Réservation annulée avec succès.\n\nLe créneau est maintenant libéré et disponible pour de nouvelles réservations.');
      
      // Reload bookings to get updated data
      await loadBookings();
    } catch (error) {
      console.error('Failed to cancel booking:', error);
      alert('❌ Erreur lors de l\'annulation de la réservation');
    }
  };

  if (isLoading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-gray-200 h-32 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-500 mr-2" />
            <p className="text-red-700">{error}</p>
          </div>
          <button
            onClick={() => loadBookings()}
            className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Mes réservations
          </h1>
          <p className="text-gray-600">
            Gérez vos réservations et consultez les détails des rendez-vous
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center gap-2 px-6 py-3 bg-brand text-white rounded-lg hover:bg-brand-dark transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Nouvelle réservation
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Practitioner Filter */}
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              value={selectedPractitioner}
              onChange={(e) => setSelectedPractitioner(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
            >
              <option value="me">Mon planning</option>
              <option value="all">Tous les plannings</option>
              {practitioners.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Rechercher par nom, email ou téléphone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
            >
              <option value="active">Réservations actives</option>
              <option value="all">Tous les statuts</option>
              <option value="confirmed">Confirmées</option>
              <option value="pending">En attente</option>
              <option value="canceled">Annulées</option>
            </select>
          </div>

          {/* Date Filter */}
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
            >
              <option value="all">Toutes les dates</option>
              <option value="today">Aujourd'hui</option>
              <option value="week">Cette semaine</option>
              <option value="upcoming">À venir</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      <div className="mb-6">
        <p className="text-sm text-gray-600">
          {filteredBookings.length} réservation{filteredBookings.length !== 1 ? 's' : ''} trouvée{filteredBookings.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {filteredBookings.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucune réservation trouvée
            </h3>
            <p className="text-gray-600">
              {searchTerm || statusFilter !== 'all' || dateFilter !== 'all'
                ? 'Essayez de modifier vos filtres de recherche.'
                : 'Vous n\'avez pas encore de réservations.'}
            </p>
          </div>
        ) : (
          filteredBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onViewDetails={setSelectedBooking}
              onCancel={handleCancelBooking}
            />
          ))
        )}
      </div>

      {/* Create Booking Modal */}
      <AnimatePresence>
        {showCreateForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">
                    Créer une nouvelle réservation
                  </h2>
                  <button
                    onClick={() => setShowCreateForm(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <CreateBookingForm
                  onSuccess={() => {
                    setShowCreateForm(false);
                    loadBookings();
                  }}
                  onCancel={() => setShowCreateForm(false)}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Détails de la réservation
                </h2>
                <button
                  onClick={() => setSelectedBooking(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Customer Info */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Informations client
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nom
                      </label>
                      <p className="text-gray-900">{selectedBooking.customer_name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <p className="text-gray-900">{selectedBooking.customer_email}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Téléphone
                      </label>
                      <p className="text-gray-900">{selectedBooking.customer_phone}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Statut
                      </label>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedBooking.status)}`}>
                        {getStatusLabel(selectedBooking.status)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Booking Info */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Informations de réservation
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Date et heure
                      </label>
                      <p className="text-gray-900">
                        {format(parseISO(selectedBooking.start_time), 'EEEE d MMMM yyyy', { locale: fr })}
                        <br />
                        {format(parseISO(selectedBooking.start_time), 'HH:mm')} - {format(parseISO(selectedBooking.end_time), 'HH:mm')}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Praticien(s)
                      </label>
                      <p className="text-gray-900">
                        {selectedBooking.practitioners.map(p => p.name).join(', ')}
                      </p>
                    </div>
                    {selectedBooking.room && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Salle
                        </label>
                        <p className="text-gray-900">{selectedBooking.room.name}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Notes
                  </h3>
                  <textarea
                    value={selectedBooking.notes || ''}
                    onChange={(e) => {
                      setSelectedBooking({
                        ...selectedBooking,
                        notes: e.target.value
                      });
                    }}
                    placeholder="Ajouter des notes..."
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                    rows={4}
                  />
                  <button
                    onClick={() => {
                      handleUpdateNotes(selectedBooking.id, selectedBooking.notes || '');
                      setSelectedBooking(null);
                    }}
                    className="mt-2 px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
                  >
                    Sauvegarder les notes
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
