export type UserRole = 'admin' | 'user';

export type IncidentStatus = 'Pending' | 'In Progress' | 'Resolved';

export type IncidentType = 'Theft' | 'Trespassing' | 'Fire' | 'Vandalism' | 'Suspicious Activity' | 'Accident' | 'Other';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  type: IncidentType;
  location: string;
  timestamp: string;
  status: IncidentStatus;
  assignedTo?: string;
  reportedBy: string;
  cameraId?: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  images?: string[];
}

export interface Camera {
  id: string;
  name: string;
  location: string;
  status: 'Online' | 'Offline' | 'Maintenance';
  streamUrl?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'incident' | 'assignment' | 'status' | 'alert';
  incidentId?: string;
}

export interface DashboardSummary {
  totalIncidents: number;
  pendingIncidents: number;
  inProgressIncidents: number;
  resolvedIncidents: number;
  onlineCameras: number;
  totalCameras: number;
  personnelCount: number;
  unreadNotifications: number;
}

export interface MlZonePoint {
  x: number;
  y: number;
}

export interface MlRestrictedZone {
  name: string;
  points: MlZonePoint[];
}

export interface MlAnalysisOptions {
  cameraId?: string;
  location: string;
  reportedBy: number;
  minMotionArea?: number;
  loiteringSeconds?: number;
  intrusionCooldownSeconds?: number;
  objectRemovalPersistenceFrames?: number;
  restrictedZones?: MlRestrictedZone[];
  pushToBackend: boolean;
}

export interface MlDetectionEvent {
  eventType: string;
  title: string;
  description: string;
  incidentType: IncidentType;
  priority: Incident['priority'];
  timestampSeconds: number;
  timestampIso: string;
  confidence: number;
  cameraId?: string;
  location: string;
  frameNumber: number;
  metadata: Record<string, unknown>;
}

export interface MlAnalysisSummary {
  analysisId: string;
  filename: string;
  startedAt: string;
  completedAt: string;
  durationSeconds: number;
  totalFrames: number;
  fps: number;
  eventsDetected: number;
  incidentsPushed: number;
}

export interface MlAnalysisResult {
  summary: MlAnalysisSummary;
  events: MlDetectionEvent[];
}

export interface MlReportSummary {
  totalAnalyses: number;
  totalEvents: number;
  byEventType: Record<string, number>;
  byPriority: Record<string, number>;
}
