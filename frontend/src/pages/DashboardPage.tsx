import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { useIncidents } from '@/context/IncidentContext';
import { motion } from 'framer-motion';
import { AlertTriangle, Camera, CheckCircle, Clock, Flame, ShieldAlert, TrendingUp, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';

const statusColors: Record<string, string> = {
  'Pending': 'bg-warning/10 text-warning border-warning/20',
  'In Progress': 'bg-accent/10 text-accent border-accent/20',
  'Resolved': 'bg-success/10 text-success border-success/20',
};

const priorityColors: Record<string, string> = {
  'Low': 'bg-muted text-muted-foreground',
  'Medium': 'bg-warning/10 text-warning',
  'High': 'bg-destructive/10 text-destructive',
  'Critical': 'bg-destructive text-destructive-foreground',
};

  const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { incidents, cameras, users, dashboardSummary } = useIncidents();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'admin';
  const myIncidents = isAdmin ? incidents : incidents.filter(i => i.assignedTo === user?.id || i.reportedBy === user?.id);

  const stats = [
    { label: 'Total Incidents', value: incidents.length, icon: AlertTriangle, color: 'text-warning' },
    { label: 'Pending', value: incidents.filter(i => i.status === 'Pending').length, icon: Clock, color: 'text-warning' },
    { label: 'In Progress', value: incidents.filter(i => i.status === 'In Progress').length, icon: TrendingUp, color: 'text-accent' },
    { label: 'Resolved', value: incidents.filter(i => i.status === 'Resolved').length, icon: CheckCircle, color: 'text-success' },
  ];

  const adminStats = [
    { label: 'Online Cameras', value: dashboardSummary?.onlineCameras ?? cameras.filter(c => c.status === 'Online').length, icon: Camera, color: 'text-primary' },
    { label: 'Personnel', value: dashboardSummary?.personnelCount ?? users.filter(u => u.role === 'user').length, icon: Users, color: 'text-accent' },
  ];

  const recentIncidents = [...(isAdmin ? incidents : myIncidents)].sort((a, b) =>
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  ).slice(0, 5);

  const critical = incidents.filter(i => i.priority === 'Critical' && i.status !== 'Resolved');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading text-foreground">
          {isAdmin ? 'Admin' : 'My'} Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">Welcome back, {user?.name}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="bg-card border-border hover:border-primary/30 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <s.icon className={`w-5 h-5 ${s.color}`} />
                  <span className="text-2xl font-heading text-foreground">{s.value}</span>
                </div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {isAdmin && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {adminStats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.05 }}>
              <Card className="bg-card border-border">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <s.icon className={`w-5 h-5 ${s.color}`} />
                    <span className="text-2xl font-heading text-foreground">{s.value}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {/* Recent incidents */}
        <div className="md:col-span-2">
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-heading text-foreground flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-warning" />
                Recent Incidents
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {recentIncidents.map(inc => (
                <div
                  key={inc.id}
                  onClick={() => navigate(`/incidents/${inc.id}`)}
                  className="flex items-center justify-between p-3 rounded-md bg-muted/50 hover:bg-muted cursor-pointer transition-colors border border-transparent hover:border-border"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-muted-foreground">{inc.id}</span>
                      <Badge className={`text-xs ${priorityColors[inc.priority]}`}>{inc.priority}</Badge>
                    </div>
                    <p className="text-sm text-foreground truncate mt-0.5">{inc.title}</p>
                    <p className="text-xs text-muted-foreground">{inc.location}</p>
                  </div>
                  <Badge variant="outline" className={`text-xs ml-2 ${statusColors[inc.status]}`}>
                    {inc.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Critical alerts */}
        <div>
          <Card className="bg-card border-destructive/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-heading text-foreground flex items-center gap-2">
                <Flame className="w-4 h-4 text-destructive animate-pulse-glow" />
                Critical Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {critical.length === 0 ? (
                <p className="text-sm text-muted-foreground">No critical alerts</p>
              ) : (
                critical.map(inc => (
                  <div
                    key={inc.id}
                    onClick={() => navigate(`/incidents/${inc.id}`)}
                    className="p-3 rounded-md bg-destructive/5 border border-destructive/10 cursor-pointer hover:bg-destructive/10 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-destructive" />
                      <span className="text-xs font-mono text-muted-foreground">{inc.id}</span>
                    </div>
                    <p className="text-sm text-foreground mt-1">{inc.title}</p>
                    <p className="text-xs text-muted-foreground">{inc.location}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
