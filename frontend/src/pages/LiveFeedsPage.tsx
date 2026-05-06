import React, { useState } from 'react';
import { useIncidents } from '@/context/IncidentContext';
import { motion } from 'framer-motion';
import { Camera, Circle, Maximize2, Volume2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const statusDot: Record<string, string> = {
  'Online': 'bg-success',
  'Offline': 'bg-destructive',
  'Maintenance': 'bg-warning',
};

const LiveFeedsPage: React.FC = () => {
  const { cameras } = useIncidents();
  const [selectedCamera, setSelectedCamera] = useState<string | null>(null);

  const fullscreenCam = selectedCamera ? cameras.find(c => c.id === selectedCamera) : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading text-foreground flex items-center gap-2">
            <Camera className="w-6 h-6 text-primary" />
            Live Feeds
          </h1>
          <p className="text-sm text-muted-foreground">
            {cameras.filter(c => c.status === 'Online').length}/{cameras.length} cameras online
          </p>
        </div>
      </div>

      {/* Fullscreen view */}
      {fullscreenCam && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4">
          <Card className="bg-card border-primary/30 overflow-hidden">
            <div className="relative aspect-video bg-muted scanline flex items-center justify-center">
              <div className="text-center">
                <Camera className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Live Feed — {fullscreenCam.name}</p>
                <p className="text-xs text-muted-foreground">{fullscreenCam.location}</p>
              </div>
              {/* Overlay elements */}
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <Badge className="bg-destructive/80 text-destructive-foreground text-xs">● LIVE</Badge>
                <span className="text-xs font-mono text-foreground/70">{fullscreenCam.id}</span>
              </div>
              <div className="absolute top-3 right-3 flex gap-2">
                <button className="p-1.5 bg-card/80 rounded hover:bg-card transition-colors">
                  <Volume2 className="w-4 h-4 text-foreground" />
                </button>
                <button onClick={() => setSelectedCamera(null)} className="p-1.5 bg-card/80 rounded hover:bg-card transition-colors">
                  <Maximize2 className="w-4 h-4 text-foreground" />
                </button>
              </div>
              <div className="absolute bottom-3 right-3 text-xs font-mono text-foreground/50">
                {new Date().toLocaleTimeString()}
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Grid */}
      <div className="grid-feed">
        {cameras.map((cam, i) => (
          <motion.div
            key={cam.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.03 }}
          >
            <Card
              className={`bg-card border-border overflow-hidden cursor-pointer transition-all hover:border-primary/40 ${
                selectedCamera === cam.id ? 'border-primary ring-1 ring-primary/20' : ''
              } ${cam.status !== 'Online' ? 'opacity-60' : ''}`}
              onClick={() => cam.status === 'Online' && setSelectedCamera(cam.id === selectedCamera ? null : cam.id)}
            >
              <div className="relative aspect-video bg-muted scanline flex items-center justify-center">
                {cam.status === 'Online' ? (
                  <Camera className="w-8 h-8 text-muted-foreground" />
                ) : (
                  <div className="text-center">
                    <Camera className="w-8 h-8 text-muted-foreground/40 mx-auto" />
                    <p className="text-xs text-muted-foreground mt-1">{cam.status}</p>
                  </div>
                )}
                {cam.status === 'Online' && (
                  <div className="absolute top-2 left-2">
                    <Badge className="bg-destructive/80 text-destructive-foreground text-[10px] px-1.5 py-0">● LIVE</Badge>
                  </div>
                )}
                <span className="absolute top-2 right-2 text-[10px] font-mono text-foreground/50">{cam.id}</span>
              </div>
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">{cam.name}</p>
                    <p className="text-xs text-muted-foreground">{cam.location}</p>
                  </div>
                  <Circle className={`w-2.5 h-2.5 ${statusDot[cam.status]} rounded-full`} fill="currentColor" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default LiveFeedsPage;
