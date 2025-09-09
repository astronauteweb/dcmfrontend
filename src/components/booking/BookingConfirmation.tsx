import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Calendar, MapPin, Phone, Mail } from 'lucide-react';
import Button from '../ui/Button';

interface BookingDetails {
  id: number;
  service_id: number;
  start_time: string;
  end_time: string;
  status: string;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  notes?: string;
  created_at: string;
  practitioners: Array<{id: number; name: string}>;
  service?: {
    name: string;
    description?: string;
  };
}

interface BookingConfirmationProps {
  booking: BookingDetails;
  onNewBooking?: () => void;
  onGoHome?: () => void;
}

interface Service {
  id: number;
  name: string;
  description?: string;
  duration_minutes: number;
  requires_practitioners: number;
  buffer_before_minutes: number;
  buffer_after_minutes: number;
}

const BookingConfirmation: React.FC<BookingConfirmationProps> = ({
  booking,
  onNewBooking,
  onGoHome,
}) => {
  const [serviceName, setServiceName] = React.useState<string>('Service réservé');

  // Debug: Afficher la structure de l'objet booking
  React.useEffect(() => {
    console.log('✅ Booking object:', booking);
    console.log('✅ booking.start_time:', booking.start_time);
    console.log('✅ booking.end_time:', booking.end_time);
    console.log('✅ booking.service_id:', booking.service_id);
    console.log('✅ booking.service:', booking.service);
  }, [booking]);

  React.useEffect(() => {
    const fetchServiceName = async () => {
      try {
        const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
        console.log('Fetching services from:', `${apiBaseUrl}/api/services`);
        const response = await fetch(`${apiBaseUrl}/api/services`);
        console.log('Services API response status:', response.status);
        
        if (response.ok) {
          const services: Service[] = await response.json();
          console.log('Services received:', services);
          const service = services.find(s => s.id === booking.service_id);
          console.log('Found service:', service);
          if (service) {
            setServiceName(service.name);
            console.log('Service name set to:', service.name);
          } else {
            console.log('Service not found for ID:', booking.service_id);
          }
        } else {
          console.error('Failed to fetch services, status:', response.status);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération du service:', error);
      }
    };

    // Priorité 1: Utiliser le nom du service depuis l'objet booking si disponible
    if (booking.service?.name) {
      console.log('Using service name from booking object:', booking.service.name);
      setServiceName(booking.service.name);
    } 
    // Priorité 2: Récupérer depuis l'API si service_id disponible
    else if (booking.service_id) {
      console.log('Fetching service name for ID:', booking.service_id);
      fetchServiceName();
    } else {
      console.log('No service_id available in booking:', booking);
    }
  }, [booking.service_id, booking.service?.name]);

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Date à confirmer';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Date à confirmer';
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    if (!dateString) return 'Heure à confirmer';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Heure à confirmer';
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const addToCalendar = () => {
    const startDate = new Date(booking.start_time);
    const endDate = new Date(booking.end_time);
    
    const formatDateForCalendar = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const practitionerName = booking.practitioners.length > 0 ? booking.practitioners[0].name : 'À confirmer';

    const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(serviceName)}&dates=${formatDateForCalendar(startDate)}/${formatDateForCalendar(endDate)}&details=${encodeURIComponent(`Réservation confirmée chez Doux ce Moman\n\nService: ${serviceName}\nPraticien: ${practitionerName}\n\nNuméro de réservation: ${booking.id}`)}&location=${encodeURIComponent('Doux ce Moman - Institut de bien-être')}`;
    
    window.open(calendarUrl, '_blank');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <div className="bg-white rounded-2xl shadow-lg p-8">
        {/* Header de confirmation */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6"
          >
            <CheckCircle className="text-green-600" size={40} />
          </motion.div>
          
          <h2 className="font-playfair text-3xl font-bold text-gray-800 mb-4">
            Réservation confirmée !
          </h2>
          
          <p className="text-gray-600 text-lg mb-2">
            Votre rendez-vous a été enregistré avec succès
          </p>
          
          <div className="inline-flex items-center px-4 py-2 bg-[#F7D9D9] rounded-full">
            <span className="text-[#D4A574] font-semibold">
              Réservation n° {booking.id}
            </span>
          </div>
        </div>

        {/* Détails de la réservation */}
        <div className="bg-gray-50 rounded-xl p-6 mb-8">
          <h3 className="font-playfair font-bold text-gray-800 mb-6 text-xl">
            Détails de votre rendez-vous
          </h3>
          
          <div className="space-y-4">
            {/* Service */}
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-[#D4A574] rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white text-sm">✨</span>
              </div>
              <div>
                <p className="font-semibold text-gray-800">{serviceName}</p>
              </div>
            </div>

            {/* Date */}
            <div className="flex items-start space-x-3">
              <Calendar className="text-[#D4A574] mt-1" size={20} />
              <div>
                <p className="font-semibold text-gray-800">
                  {formatDate(booking.start_time)}
                </p>
                <p className="text-gray-600 text-sm">
                  {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
                </p>
              </div>
            </div>

            {/* Lieu */}
            <div className="flex items-start space-x-3">
              <MapPin className="text-[#D4A574] mt-1" size={20} />
              <div>
                <p className="font-semibold text-gray-800">Doux ce Moman</p>
                <p className="text-gray-600 text-sm">Institut de bien-être</p>
              </div>
            </div>
          </div>
        </div>

        {/* Informations importantes */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
          <h3 className="font-playfair font-bold text-blue-800 mb-4">
            Informations importantes
          </h3>
          
          <div className="space-y-2 text-blue-700 text-sm">
            <p>• Merci d'arriver 10 minutes avant votre rendez-vous</p>
            <p>• Pensez à apporter une pièce d'identité</p>
            <p>• En cas d'empêchement, prévenez-nous au moins 24h à l'avance</p>
            {booking.customer_email && (
              <p>• Un email de confirmation vous a été envoyé à {booking.customer_email}</p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-4">
          {/* Bouton principal - Ajouter au calendrier */}
          <Button
            variant="primary"
            onClick={addToCalendar}
            className="w-full flex items-center justify-center space-x-2"
          >
            <Calendar size={20} />
            <span>Ajouter à mon calendrier</span>
          </Button>

          {/* Actions secondaires */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {onNewBooking && (
              <Button
                variant="secondary"
                onClick={onNewBooking}
                className="flex items-center justify-center space-x-2"
              >
                <span>Nouvelle réservation</span>
              </Button>
            )}
            
            {onGoHome && (
              <Button
                variant="secondary"
                onClick={onGoHome}
                className="flex items-center justify-center space-x-2"
              >
                <span>Retour à l'accueil</span>
              </Button>
            )}
          </div>
        </div>

        {/* Contact */}
        <div className="mt-8 pt-6 border-t border-gray-200 text-center">
          <p className="text-gray-600 text-sm mb-4">
            Une question ? Contactez-nous
          </p>
          
          <div className="flex justify-center space-x-6 text-sm">
            <a 
              href="tel:+33123456789" 
              className="flex items-center space-x-1 text-[#D4A574] hover:underline"
            >
              <Phone size={16} />
              <span>01 23 45 67 89</span>
            </a>
            
            <a 
              href="mailto:contact@douxcemoman.fr" 
              className="flex items-center space-x-1 text-[#D4A574] hover:underline"
            >
              <Mail size={16} />
              <span>contact@douxcemoman.fr</span>
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default BookingConfirmation;
