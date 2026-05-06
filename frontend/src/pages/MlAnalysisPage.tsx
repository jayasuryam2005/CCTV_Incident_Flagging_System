import React, { useEffect, useMemo, useState } from 'react';
import { Brain, Upload, ShieldAlert, FileBarChart2, Video, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useIncidents } from '@/context/IncidentContext';
import { MlAnalysisResult, MlReportSummary } from '@/types';

const MlAnalysisPage: React.FC = () => {
  const { user } = useAuth();
  const { cameras, refreshData } = useIncidents();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [cameraId, setCameraId] = useState<string>('none');
  const [location, setLocation] = useState('');
  const [loiteringSeconds, setLoiteringSeconds] = useState('15');
  const [zoneName, setZoneName] = useState('Restricted Gate');
  const [zonePoints, setZonePoints] = useState('600,120\n900,120\n900,420\n600,420');
  const [pushToBackend, setPushToBackend] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [analyses, setAnalyses] = useState<MlAnalysisResult[]>([]);
  const [report, setReport] = useState<MlReportSummary | null>(null);

  const selectedCamera = useMemo(
    () => cameras.find(camera => camera.id === cameraId),
    [cameras, cameraId],
  );

  useEffect(() => {
    if (selectedCamera) {
      setLocation(selectedCamera.location);
    }
  }, [selectedCamera]);

  const loadMlData = async () => {
    const [analysisData, reportData] = await Promise.all([
      api.getMlAnalyses(),
      api.getMlReportSummary(),
    ]);
    setAnalyses(analysisData);
    setReport(reportData);
  };

  useEffect(() => {
    void loadMlData().catch((error) => {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'Unable to load ML data');
    });
  }, []);

  const parseZonePoints = () => zonePoints
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const [x, y] = line.split(',').map(value => Number(value.trim()));
      if (Number.isNaN(x) || Number.isNaN(y)) {
        throw new Error('Zone points must be in "x,y" format');
      }
      return { x, y };
    });

  const handleAnalyze = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedFile) {
      toast.error('Please select a video file');
      return;
    }

    try {
      setIsSubmitting(true);
      const restrictedZones = zonePoints.trim() ? [{ name: zoneName || 'Restricted Zone', points: parseZonePoints() }] : [];

      await api.analyzeVideo(selectedFile, {
        cameraId: cameraId === 'none' ? undefined : cameraId,
        location: location || selectedCamera?.location || 'Unknown Location',
        reportedBy: Number(user?.id || 1),
        loiteringSeconds: Number(loiteringSeconds) || 15,
        pushToBackend,
        restrictedZones,
      });

      toast.success(pushToBackend ? 'Analysis complete and incidents pushed to backend' : 'Analysis complete');
      await loadMlData();
      if (pushToBackend) {
        await refreshData();
      }
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'Unable to analyze video');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-heading text-foreground flex items-center gap-2">
            <Brain className="w-6 h-6 text-primary" />
            ML Analysis
          </h1>
          <p className="text-sm text-muted-foreground">Detection Engine, alert generation, review workflow, and report snapshots.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="bg-card border-border lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-sm font-heading text-foreground flex items-center gap-2">
              <Upload className="w-4 h-4 text-primary" />
              Run Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAnalyze} className="space-y-4">
              <div>
                <Label>Video File</Label>
                <Input type="file" accept="video/*" onChange={e => setSelectedFile(e.target.files?.[0] || null)} className="mt-1 bg-muted border-border" />
              </div>

              <div>
                <Label>Camera</Label>
                <Select value={cameraId} onValueChange={setCameraId}>
                  <SelectTrigger className="mt-1 bg-muted border-border">
                    <SelectValue placeholder="Select camera" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No camera selected</SelectItem>
                    {cameras.map(camera => (
                      <SelectItem key={camera.id} value={camera.id}>{camera.name} ({camera.id})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Location</Label>
                <Input value={location} onChange={e => setLocation(e.target.value)} className="mt-1 bg-muted border-border" />
              </div>

              <div>
                <Label>Loitering Threshold (seconds)</Label>
                <Input value={loiteringSeconds} onChange={e => setLoiteringSeconds(e.target.value)} className="mt-1 bg-muted border-border" />
              </div>

              <div>
                <Label>Restricted Zone Name</Label>
                <Input value={zoneName} onChange={e => setZoneName(e.target.value)} className="mt-1 bg-muted border-border" />
              </div>

              <div>
                <Label>Restricted Zone Points</Label>
                <Textarea
                  value={zonePoints}
                  onChange={e => setZonePoints(e.target.value)}
                  className="mt-1 bg-muted border-border min-h-[120px]"
                  placeholder={'600,120\n900,120\n900,420\n600,420'}
                />
                <p className="text-xs text-muted-foreground mt-1">One `x,y` point per line.</p>
              </div>

              <div className="flex items-center justify-between rounded-md border border-border bg-muted/40 p-3">
                <div>
                  <p className="text-sm text-foreground">Push alerts to backend</p>
                  <p className="text-xs text-muted-foreground">Create incidents automatically after analysis.</p>
                </div>
                <Switch checked={pushToBackend} onCheckedChange={setPushToBackend} />
              </div>

              <Button type="submit" disabled={isSubmitting} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                {isSubmitting ? 'Analyzing...' : 'Run Detection Engine'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <div className="grid md:grid-cols-3 gap-4">
            <Card className="bg-card border-border">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <Video className="w-5 h-5 text-primary" />
                  <span className="text-2xl font-heading text-foreground">{report?.totalAnalyses ?? 0}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Analyses Completed</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <Activity className="w-5 h-5 text-warning" />
                  <span className="text-2xl font-heading text-foreground">{report?.totalEvents ?? 0}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Flagged Events</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <ShieldAlert className="w-5 h-5 text-destructive" />
                  <span className="text-2xl font-heading text-foreground">{report?.byPriority?.Critical ?? 0}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Critical Detections</p>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-sm font-heading text-foreground flex items-center gap-2">
                <FileBarChart2 className="w-4 h-4 text-accent" />
                Review Dashboard
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {analyses.length === 0 ? (
                <p className="text-sm text-muted-foreground">No analyses yet. Upload footage to start the pipeline.</p>
              ) : analyses.map(analysis => (
                <div key={analysis.summary.analysisId} className="rounded-md border border-border bg-muted/30 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <p className="text-sm font-medium text-foreground">{analysis.summary.filename}</p>
                      <p className="text-xs text-muted-foreground">
                        {analysis.summary.eventsDetected} events • {analysis.summary.durationSeconds}s • {analysis.summary.incidentsPushed} incidents pushed
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs border-primary/30 text-primary">
                      {analysis.summary.analysisId.slice(0, 8)}
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    {analysis.events.length === 0 ? (
                      <p className="text-xs text-muted-foreground">No suspicious activity flagged in this analysis.</p>
                    ) : analysis.events.slice(0, 5).map((eventItem, index) => (
                      <div key={`${analysis.summary.analysisId}-${index}`} className="flex items-start justify-between gap-3 rounded-md bg-card p-3 border border-border">
                        <div>
                          <p className="text-sm text-foreground">{eventItem.title}</p>
                          <p className="text-xs text-muted-foreground">{eventItem.description}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Frame {eventItem.frameNumber} • {eventItem.timestampSeconds}s • {eventItem.location}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge className="text-xs bg-primary/20 text-primary">{eventItem.incidentType}</Badge>
                          <p className="text-xs text-muted-foreground mt-2">{Math.round(eventItem.confidence * 100)}% confidence</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MlAnalysisPage;
