import React, { useState, useMemo } from 'react';
import { useIncidents } from '@/context/IncidentContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, Search, Filter, Plus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IncidentStatus, IncidentType } from '@/types';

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

const incidentTypes: IncidentType[] = ['Theft', 'Trespassing', 'Fire', 'Vandalism', 'Suspicious Activity', 'Accident', 'Other'];
const statuses: IncidentStatus[] = ['Pending', 'In Progress', 'Resolved'];

const IncidentsPage: React.FC = () => {
  const { incidents } = useIncidents();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    return incidents.filter(i => {
      const matchSearch = !search || i.title.toLowerCase().includes(search.toLowerCase()) ||
        i.id.toLowerCase().includes(search.toLowerCase()) || i.location.toLowerCase().includes(search.toLowerCase());
      const matchType = typeFilter === 'all' || i.type === typeFilter;
      const matchStatus = statusFilter === 'all' || i.status === statusFilter;
      return matchSearch && matchType && matchStatus;
    });
  }, [incidents, search, typeFilter, statusFilter]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-heading text-foreground flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-warning" />
            Incidents
          </h1>
          <p className="text-sm text-muted-foreground">{filtered.length} incidents found</p>
        </div>
        <Button onClick={() => navigate('/incidents/new')} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> Report Incident
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search incidents..." className="pl-9 bg-muted border-border"
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[160px] bg-muted border-border">
            <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {incidentTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px] bg-muted border-border">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {statuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      <div className="space-y-2">
        {filtered.map((inc, i) => (
          <motion.div key={inc.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
            <Card
              onClick={() => navigate(`/incidents/${inc.id}`)}
              className="bg-card border-border hover:border-primary/30 cursor-pointer transition-all"
            >
              <CardContent className="p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono text-muted-foreground">{inc.id}</span>
                    <Badge className={`text-xs ${priorityColors[inc.priority]}`}>{inc.priority}</Badge>
                    <Badge variant="outline" className="text-xs">{inc.type}</Badge>
                  </div>
                  <p className="text-sm font-medium text-foreground mt-1 truncate">{inc.title}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span>{inc.location}</span>
                    <span>•</span>
                    <span>{new Date(inc.timestamp).toLocaleString()}</span>
                  </div>
                </div>
                <Badge variant="outline" className={`text-xs whitespace-nowrap ${statusColors[inc.status]}`}>
                  {inc.status}
                </Badge>
              </CardContent>
            </Card>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p>No incidents found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default IncidentsPage;
