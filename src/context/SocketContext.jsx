import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { useSite } from '../hooks/useSite';
import { connectSocket, disconnectSocket } from '../services/socketService';
import { parseAlert, parseEventSiteId, parseLiveOccupancy } from '../services/contract';
import { SOCKET_EVENTS, SOCKET_URL } from '../utils/constants';
import Notification from '../components/common/Notification.jsx';

export const SocketContext = createContext(null);

const MAX_SAMPLES = 100; // cap memory used by the live chart points

export function SocketProvider({ children }) {
  const { token } = useAuth();
  const { siteId } = useSite();
  // 'unconfigured' | 'connecting' | 'connected' | 'disconnected'
  const [status, setStatus] = useState(SOCKET_URL ? 'connecting' : 'unconfigured');
  const [liveOccupancy, setLiveOccupancy] = useState(null);
  const [samples, setSamples] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [unreadAlerts, setUnreadAlerts] = useState(0);

  useEffect(() => {
    if (!token) return undefined; // only connect while signed in
    const socket = connectSocket(token);
    if (!socket) {
      setStatus('unconfigured');
      return undefined;
    }
    setStatus(socket.connected ? 'connected' : 'connecting');

    const onConnect = () => setStatus('connected');
    const onDisconnect = () => setStatus('disconnected');

    // `live_occupancy`: update KPI immediately and remember the point for the chart.
    const onOccupancy = (payload) => {
      const eventSite = parseEventSiteId(payload);
      if (eventSite && siteId && eventSite !== siteId) return; // another site's event
      const value = parseLiveOccupancy(payload);
      if (value === null) return; // ignore payloads we cannot read - never invent a value
      setLiveOccupancy(value);
      setSamples((prev) => [...prev.slice(-(MAX_SAMPLES - 1)), { time: Date.now(), occupancy: value }]);
    };

    // `alert`: show a toast distinguishing entry/exit and severity.
    const onAlert = (payload) => {
      const alert = parseAlert(payload);
      const record = {
        ...alert,
        id: alert.id ?? `alert-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        occurredAt: alert.occurredAt ?? Date.now(),
      };
      setAlerts((prev) => [record, ...prev].slice(0, 20));
      setUnreadAlerts((n) => n + 1);
      toast.custom((t) => <Notification alert={alert} visible={t.visible} onDismiss={() => toast.dismiss(t.id)} />, {
        duration: 6000,
      });
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onDisconnect);
    socket.on(SOCKET_EVENTS.LIVE_OCCUPANCY, onOccupancy);
    socket.on(SOCKET_EVENTS.ALERT, onAlert);

    // Cleanup removes exactly the listeners we added, then closes the connection.
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onDisconnect);
      socket.off(SOCKET_EVENTS.LIVE_OCCUPANCY, onOccupancy);
      socket.off(SOCKET_EVENTS.ALERT, onAlert);
      disconnectSocket();
      setLiveOccupancy(null);
      setSamples([]);
      setAlerts([]);
      setUnreadAlerts(0);
    };
  }, [token, siteId]);

  const clearAlerts = useCallback(() => setUnreadAlerts(0), []);
  const value = useMemo(
    () => ({ status, liveOccupancy, samples, alerts, unreadAlerts, clearAlerts }),
    [status, liveOccupancy, samples, alerts, unreadAlerts, clearAlerts],
  );
  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}
