import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useIncidents } from '@/context/IncidentContext';
import { useAuth } from '@/context/AuthContext';
import { ArrowLeft, MapPin, Clock, User, Camera, Tag } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IncidentStatus } from '@/types';
import { toast } from 'sonner';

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

const IncidentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { incidents, users, updateIncidentStatus, assignIncident } = useIncidents();
  const { user } = useAuth();

  const incident = incidents.find(i => i.id === id);
  if (!incident) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        <p>Incident not found</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/incidents')}>Back to Incidents</Button>
      </div>
    );
  }

  const assignedUser = incident.assignedTo ? users.find(u => u.id === incident.assignedTo) : null;
  const reportedUser = users.find(u => u.id === incident.reportedBy);
  const isAdmin = user?.role === 'admin';
  const personnel = users.filter(u => u.role === 'user');

  const handleStatusChange = async (status: string) => {
    try {
      await updateIncidentStatus(incident.id, status as IncidentStatus);
      toast.success(`Status updated to ${status}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to update status');
    }
  };

  const handleAssign = async (userId: string) => {
    try {
      await assignIncident(incident.id, userId);
      const assignee = users.find(u => u.id === userId);
      toast.success(`Assigned to ${assignee?.name}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to assign incident');
    }
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <button onClick={() => navigate('/incidents')} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Incidents
      </button>

      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-mono text-muted-foreground">{incident.id}</span>
            <Badge className={`text-xs ${priorityColors[incident.priority]}`}>{incident.priority}</Badge>
            <Badge variant="outline" className={`text-xs ${statusColors[incident.status]}`}>{incident.status}</Badge>
          </div>
          <h1 className="text-xl font-heading text-foreground">{incident.title}</h1>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-heading text-foreground">Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-foreground/80">{incident.description}</p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Tag className="w-4 h-4" /> <span>{incident.type}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-4 h-4" /> <span>{incident.location}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-4 h-4" /> <span>{new Date(incident.timestamp).toLocaleString()}</span>
              </div>
              {incident.cameraId && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Camera className="w-4 h-4" /> <span>{incident.cameraId}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-muted-foreground">
                <User className="w-4 h-4" /> <span>Reported by: {reportedUser?.name || 'Unknown'}</span>
              </div>
              {assignedUser && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="w-4 h-4" /> <span>Assigned to: {assignedUser.name}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Actions (Admin) */}
        {isAdmin && (
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-heading text-foreground">Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Update Status</label>
                <Select value={incident.status} onValueChange={handleStatusChange}>
                  <SelectTrigger className="bg-muted border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Assign to Personnel</label>
                <Select value={incident.assignedTo || ''} onValueChange={handleAssign}>
                  <SelectTrigger className="bg-muted border-border">
                    <SelectValue placeholder="Select personnel" />
                  </SelectTrigger>
                  <SelectContent>
                    {personnel.map(u => (
                      <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default IncidentDetailPage;
