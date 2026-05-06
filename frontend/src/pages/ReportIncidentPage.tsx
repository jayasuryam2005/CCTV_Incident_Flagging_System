import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useIncidents } from '@/context/IncidentContext';
import { IncidentType } from '@/types';
import { ArrowLeft, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

const incidentTypes: IncidentType[] = ['Theft', 'Trespassing', 'Fire', 'Vandalism', 'Suspicious Activity', 'Accident', 'Other'];

const ReportIncidentPage: React.FC = () => {
  const { user } = useAuth();
  const { addIncident, cameras } = useIncidents();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<IncidentType>('Other');
  const [location, setLocation] = useState('');
  const [cameraId, setCameraId] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !location.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }
    try {
      await addIncident({
        title, description, type, location,
        timestamp: new Date().toISOString(),
        status: 'Pending',
        reportedBy: user?.id || '',
        cameraId: cameraId || undefined,
        priority,
      });
      toast.success('Incident reported successfully');
      navigate('/incidents');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to submit incident');
    }
  };

  return (
    <div className="max-w-2xl space-y-4">
      <button onClick={() => navigate('/incidents')} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Incidents
      </button>

      <h1 className="text-2xl font-heading text-foreground flex items-center gap-2">
        <Plus className="w-6 h-6 text-primary" /> Report Incident
      </h1>

      <Card className="bg-card border-border">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="text-foreground">Title *</Label>
              <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Brief incident title" className="mt-1 bg-muted border-border" />
            </div>
            <div>
              <Label className="text-foreground">Description *</Label>
              <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Detailed description of the incident..." className="mt-1 bg-muted border-border min-h-[100px]" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-foreground">Incident Type</Label>
                <Select value={type} onValueChange={v => setType(v as IncidentType)}>
                  <SelectTrigger className="mt-1 bg-muted border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {incidentTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-foreground">Priority</Label>
                <Select value={priority} onValueChange={v => setPriority(v as any)}>
                  <SelectTrigger className="mt-1 bg-muted border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['Low', 'Medium', 'High', 'Critical'].map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label className="text-foreground">Location *</Label>
              <Input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Building A - Main Entrance" className="mt-1 bg-muted border-border" />
            </div>
            <div>
              <Label className="text-foreground">Camera (optional)</Label>
              <Select value={cameraId} onValueChange={setCameraId}>
                <SelectTrigger className="mt-1 bg-muted border-border"><SelectValue placeholder="Select camera" /></SelectTrigger>
                <SelectContent>
                  {cameras.filter(c => c.status === 'Online').map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name} ({c.id})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
              Submit Incident Report
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ReportIncidentPage;
