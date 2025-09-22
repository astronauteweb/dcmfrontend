import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Users, 
  TrendingUp, 
  AlertTriangle,
  Clock,
  CheckCircle,
  Globe,
  Server,
  XCircle,
  Gift,
  CreditCard,
  CalendarDays
} from 'lucide-react';
import { backofficeService, DashboardStats, SystemStatus } from '../../services/backofficeService';

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  trend?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color, trend }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
        {trend && (
          <p className="text-xs text-gray-500 mt-1">{trend}</p>
        )}
      </div>
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${color}`}>
        {icon}
      </div>
    </div>
  </motion.div>
);

export const BackofficeDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [systemLoading, setSystemLoading] = useState<boolean>(true);

  useEffect(() => {
    loadDashboardStats();
    loadSystemStatus();
  }, []);

  const loadDashboardStats = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await backofficeService.getDashboardStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
      setError(error instanceof Error ? error.message : 'Erreur de chargement');
    } finally {
      setIsLoading(false);
    }
  };

  const loadSystemStatus = async () => {
    try {
      setSystemLoading(true);
      const status = await backofficeService.getSystemStatus();
      setSystemStatus(status);
    } catch (e) {
      // In case of failure, keep null; UI will show as unavailable
      setSystemStatus(null);
    } finally {
      setSystemLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-gray-200 h-32 rounded-xl"></div>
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
            onClick={loadDashboardStats}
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
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Tableau de bord
        </h1>
        <p className="text-gray-600 mt-1">
          Bonjour {stats?.practitioner_name}, voici un aperçu de votre activité
        </p>
      </div>

      {/* Stats Grid - Réservations */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Réservations</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Aujourd'hui"
            value={stats?.today_bookings || 0}
            icon={<Clock className="w-6 h-6 text-white" />}
            color="bg-gradient-to-r from-blue-500 to-blue-600"
            trend="Réservations du jour"
          />
          
          <StatCard
            title="Cette semaine"
            value={stats?.week_bookings || 0}
            icon={<Calendar className="w-6 h-6 text-white" />}
            color="bg-gradient-to-r from-green-500 to-green-600"
            trend="Réservations hebdomadaires"
          />
          
          <StatCard
            title="Ce mois"
            value={stats?.month_bookings || 0}
            icon={<TrendingUp className="w-6 h-6 text-white" />}
            color="bg-gradient-to-r from-purple-500 to-purple-600"
            trend="Réservations mensuelles"
          />
          
          <StatCard
            title="Annulations"
            value={stats?.canceled_bookings || 0}
            icon={<AlertTriangle className="w-6 h-6 text-white" />}
            color="bg-gradient-to-r from-red-500 to-red-600"
            trend="Ce mois"
          />
        </div>
      </div>

      {/* Stats Grid - Bons Cadeaux */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Bons Cadeaux</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            title="En attente de RDV"
            value={stats?.valid_vouchers || 0}
            icon={<Gift className="w-6 h-6 text-white" />}
            color="bg-gradient-to-r from-orange-500 to-orange-600"
            trend="Bons cadeaux valides"
          />
          
          <StatCard
            title="Utilisés ce mois"
            value={stats?.used_vouchers_month || 0}
            icon={<CreditCard className="w-6 h-6 text-white" />}
            color="bg-gradient-to-r from-emerald-500 to-emerald-600"
            trend="Bons cadeaux convertis"
          />
          
          <StatCard
            title="Expirés ce mois"
            value={stats?.expired_vouchers_month || 0}
            icon={<AlertTriangle className="w-6 h-6 text-white" />}
            color="bg-gradient-to-r from-gray-500 to-gray-600"
            trend="Bons cadeaux perdus"
          />
        </div>
      </div>

      {/* Quick Actions and Upcoming Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Bookings */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <CalendarDays className="w-5 h-5 mr-2" />
            Prochaines réservations
          </h3>
          {stats?.upcoming_bookings && stats.upcoming_bookings.length > 0 ? (
            <div className="space-y-3">
              {stats.upcoming_bookings.map((booking) => (
                <div key={booking.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900">
                        {booking.customer_name}
                      </span>
                      <span className="text-xs text-gray-500">
                        {booking.date} à {booking.time}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {booking.service_name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <Calendar className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">Aucune réservation à venir</p>
            </div>
          )}
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Actions rapides
          </h3>
          <div className="space-y-3">
            <button
              onClick={() => navigate('/backoffice/bookings')}
              className="w-full flex items-center justify-between p-3 text-left bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <div className="flex items-center">
                <Calendar className="w-5 h-5 text-gray-500 mr-3" />
                <span className="text-sm font-medium text-gray-900">
                  Voir mes réservations
                </span>
              </div>
              <span className="text-xs text-gray-500">→</span>
            </button>
            
            <button
              onClick={() => navigate('/backoffice/availabilities')}
              className="w-full flex items-center justify-between p-3 text-left bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <div className="flex items-center">
                <Users className="w-5 h-5 text-gray-500 mr-3" />
                <span className="text-sm font-medium text-gray-900">
                  Gérer les disponibilités
                </span>
              </div>
              <span className="text-xs text-gray-500">→</span>
            </button>
          </div>
        </motion.div>

        {/* Status Overview */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            État du système
          </h3>
          <div className="space-y-3">
            {/* Public site */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Globe className={`w-5 h-5 mr-3 ${systemStatus?.publicSiteLive ? 'text-green-500' : 'text-red-500'}`} />
                <span className="text-sm text-gray-900">Site public</span>
              </div>
              {systemLoading ? (
                <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded-full">Vérification…</span>
              ) : systemStatus?.publicSiteLive ? (
                <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">Accessible</span>
              ) : (
                <span className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded-full">Indisponible</span>
              )}
            </div>

            {/* API status */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                {systemStatus?.apiLive ? (
                  <Server className="w-5 h-5 text-green-500 mr-3" />
                ) : (
                  <Server className="w-5 h-5 text-red-500 mr-3" />
                )}
                <span className="text-sm text-gray-900">API</span>
              </div>
              {systemLoading ? (
                <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded-full">Vérification…</span>
              ) : systemStatus?.apiLive ? (
                <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">OK</span>
              ) : (
                <span className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded-full">Hors ligne</span>
              )}
            </div>

            {/* Slots availability */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                {systemStatus?.slotsAvailableToday ? (
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-500 mr-3" />
                )}
                <span className="text-sm text-gray-900">Créneaux disponibles aujourd'hui</span>
              </div>
              {systemLoading ? (
                <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded-full">Vérification…</span>
              ) : systemStatus?.slotsAvailableToday ? (
                <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">Oui</span>
              ) : (
                <span className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded-full">Aucun</span>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
