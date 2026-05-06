import React from 'react';
import { useIncidents } from '@/context/IncidentContext';
import { Users, Shield, Camera } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const ManageUsersPage: React.FC = () => {
  const { incidents, users } = useIncidents();

  return (
    <div className="space-y-4 max-w-3xl">
      <h1 className="text-2xl font-heading text-foreground flex items-center gap-2">
        <Users className="w-6 h-6 text-accent" />
        Manage Users
      </h1>
      <p className="text-sm text-muted-foreground">{users.length} registered users</p>

      <div className="space-y-2">
        {users.map(u => {
          const assigned = incidents.filter(i => i.assignedTo === u.id && i.status !== 'Resolved').length;
          return (
            <Card key={u.id} className="bg-card border-border">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    {u.role === 'admin' ? <Shield className="w-5 h-5 text-primary" /> : <Camera className="w-5 h-5 text-muted-foreground" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{u.name}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {assigned > 0 && (
                    <Badge variant="outline" className="text-xs border-accent/30 text-accent">{assigned} active</Badge>
                  )}
                  <Badge variant="outline" className={`text-xs ${u.role === 'admin' ? 'border-primary/30 text-primary' : 'border-border text-muted-foreground'}`}>
                    {u.role}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default ManageUsersPage;
