/**
 * Hook personnalisé pour recevoir les notifications en temps réel via SSE
 * 
 * Utilise Server-Sent Events pour maintenir une connexion persistante
 * avec le serveur et recevoir les mises à jour du compteur de notifications.
 */

import { useEffect, useRef, useState } from 'react';
import { API_BASE_URL } from '../api';

interface SSEMessage {
  type: 'connected' | 'unread_count' | 'error';
  count?: number;
  message?: string;
}

export const useNotificationSSE = (onUnreadCountChange: (count: number) => void) => {
  const [isConnected, setIsConnected] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('backoffice_access_token');
    
    if (!token) {
      console.log('No auth token, skipping SSE connection');
      return;
    }

    const connectSSE = () => {
      try {
        // Créer la connexion SSE avec le token d'authentification
        const url = `${API_BASE_URL}/api/backoffice/notifications/stream`;
        const eventSource = new EventSource(url);

        eventSource.onopen = () => {
          console.log('✅ SSE connected');
          setIsConnected(true);
          
          // Annuler tout timeout de reconnexion en cours
          if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
            reconnectTimeoutRef.current = null;
          }
        };

        eventSource.onmessage = (event) => {
          try {
            const data: SSEMessage = JSON.parse(event.data);
            
            if (data.type === 'connected') {
              console.log('SSE connection established:', data.message);
            } else if (data.type === 'unread_count' && data.count !== undefined) {
              console.log('📬 Unread count updated:', data.count);
              onUnreadCountChange(data.count);
            } else if (data.type === 'error') {
              console.error('SSE error:', data.message);
            }
          } catch (error) {
            console.error('Error parsing SSE message:', error);
          }
        };

        eventSource.onerror = (error) => {
          console.error('❌ SSE connection error:', error);
          setIsConnected(false);
          eventSource.close();

          // Reconnexion automatique après 5 secondes
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log('🔄 Attempting to reconnect SSE...');
            connectSSE();
          }, 5000);
        };

        eventSourceRef.current = eventSource;
      } catch (error) {
        console.error('Error creating SSE connection:', error);
      }
    };

    // Établir la connexion
    connectSSE();

    // Cleanup
    return () => {
      if (eventSourceRef.current) {
        console.log('Closing SSE connection');
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };
  }, [onUnreadCountChange]);

  return { isConnected };
};
