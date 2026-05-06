import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Camera, DashboardSummary, Incident, IncidentStatus, Notification, User } from '@/types';
import { api } from '@/lib/api';
import { useAuth } from './AuthContext';
import { toast } from 'sonner';

interface IncidentContextType {
  incidents: Incident[];
  notifications: Notification[];
  users: User[];
  cameras: Camera[];
  dashboardSummary: DashboardSummary | null;
  isLoading: boolean;
  addIncident: (incident: Omit<Incident, 'id'>) => Promise<void>;
  updateIncidentStatus: (id: string, status: IncidentStatus) => Promise<void>;
  assignIncident: (id: string, userId: string) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  refreshData: () => Promise<void>;
  unreadCount: number;
}

const IncidentContext = createContext<IncidentContextType | null>(null);

export const useIncidents = () => {
  const ctx = useContext(IncidentContext);
  if (!ctx) throw new Error('useIncidents must be used within IncidentProvider');
  return ctx;
};

export const IncidentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [dashboardSummary, setDashboardSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const refreshData = useCallback(async () => {
    if (!isAuthenticated) {
      setIncidents([]);
      setNotifications([]);
      setUsers([]);
      setCameras([]);
      setDashboardSummary(null);
      return;
    }

    setIsLoading(true);
    try {
      const [incidentData, notificationData, userData, cameraData, summaryData] = await Promise.all([
        api.getIncidents(),
        api.getNotifications(),
        api.getUsers(),
        api.getCameras(),
        api.getDashboardSummary(),
      ]);

      setIncidents(incidentData);
      setNotifications(notificationData);
      setUsers(userData);
      setCameras(cameraData);
      setDashboardSummary(summaryData);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refreshData().catch((error) => {
      const message = error instanceof Error ? error.message : 'Unable to load dashboard data';
      console.error(error);
      toast.error(message);
    });
  }, [refreshData]);

  const addIncident = useCallback(async (incident: Omit<Incident, 'id'>) => {
    const createdIncident = await api.createIncident(incident);
    setIncidents(prev => [createdIncident, ...prev]);
    const updatedNotifications = await api.getNotifications();
    setNotifications(updatedNotifications);
    const updatedSummary = await api.getDashboardSummary();
    setDashboardSummary(updatedSummary);
  }, []);

  const updateIncidentStatus = useCallback(async (id: string, status: IncidentStatus) => {
    const updatedIncident = await api.updateIncidentStatus(id, status);
    setIncidents(prev => prev.map(i => i.id === id ? updatedIncident : i));
    setNotifications(await api.getNotifications());
    setDashboardSummary(await api.getDashboardSummary());
  }, []);

  const assignIncident = useCallback(async (id: string, userId: string) => {
    const updatedIncident = await api.assignIncident(id, userId);
    setIncidents(prev => prev.map(i => i.id === id ? updatedIncident : i));
    setNotifications(await api.getNotifications());
    setDashboardSummary(await api.getDashboardSummary());
  }, []);

  const markNotificationRead = useCallback(async (id: string) => {
    const updatedNotification = await api.markNotificationRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? updatedNotification : n));
    setDashboardSummary(await api.getDashboardSummary());
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    await api.markAllNotificationsRead();
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setDashboardSummary(await api.getDashboardSummary());
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <IncidentContext.Provider value={{
      incidents, notifications, users, cameras, dashboardSummary, isLoading,
      addIncident, updateIncidentStatus, assignIncident,
      markNotificationRead, markAllNotificationsRead, refreshData, unreadCount,
    }}>
      {children}
    </IncidentContext.Provider>
  );
};
