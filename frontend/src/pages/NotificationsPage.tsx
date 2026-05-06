import React from 'react';
import { useIncidents } from '@/context/IncidentContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bell, BellOff, AlertTriangle, CheckCircle, UserPlus, Info } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const typeIcons: Record<string, React.ReactNode> = {
  incident: <AlertTriangle className="w-4 h-4 text-warning" />,
  alert: <AlertTriangle className="w-4 h-4 text-destructive" />,
  assignment: <UserPlus className="w-4 h-4 text-accent" />,
  status: <Info className="w-4 h-4 text-primary" />,
};

const NotificationsPage: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead, unreadCount } = useIncidents();
  const navigate = useNavigate();

  const handleOpenNotification = async (notificationId: string, incidentId?: string) => {
    await markNotificationRead(notificationId);
    if (incidentId) navigate(`/incidents/${incidentId}`);
  };

  return (
    <div className="space-y-4 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading text-foreground flex items-center gap-2">
            <Bell className="w-6 h-6 text-primary" />
            Notifications
          </h1>
          <p className="text-sm text-muted-foreground">{unreadCount} unread</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={() => void markAllNotificationsRead()} className="border-border text-foreground">
            <CheckCircle className="w-4 h-4 mr-2" /> Mark all read
          </Button>
        )}
      </div>

      <div className="space-y-2">
        {notifications.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <BellOff className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p>No notifications</p>
          </div>
        ) : (
          notifications.map((n, i) => (
            <motion.div key={n.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
              <Card
                className={`bg-card border-border cursor-pointer transition-all hover:border-primary/30 ${
                  !n.read ? 'border-l-2 border-l-primary' : ''
                }`}
                onClick={() => void handleOpenNotification(n.id, n.incidentId)}
              >
                <CardContent className="p-4 flex items-start gap-3">
                  <div className="mt-0.5">{typeIcons[n.type]}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-foreground">{n.title}</p>
                      {!n.read && <Badge className="bg-primary/20 text-primary text-[10px] px-1.5 py-0">New</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">{new Date(n.timestamp).toLocaleString()}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
