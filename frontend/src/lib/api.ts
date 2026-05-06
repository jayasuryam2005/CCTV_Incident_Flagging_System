import {
  Camera,
  DashboardSummary,
  Incident,
  IncidentStatus,
  IncidentType,
  MlAnalysisOptions,
  MlAnalysisResult,
  MlDetectionEvent,
  MlReportSummary,
  Notification,
  User,
  UserRole,
} from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
const ML_API_BASE_URL = import.meta.env.VITE_ML_API_BASE_URL || 'http://localhost:8090/api/v1';
const USER_STORAGE_KEY = 'cctv-sentinel-user';

type BackendUser = {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
};

type BackendIncident = {
  id: string;
  title: string;
  description: string;
  type: string;
  location: string;
  timestamp: string;
  status: string;
  assignedTo?: number | null;
  assignedToName?: string | null;
  reportedBy: number;
  reportedByName?: string | null;
  cameraId?: string | null;
  priority: string;
  images?: string[];
};

type BackendNotification = {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: string;
  incidentId?: string | null;
};

type BackendMlEvent = {
  eventType: string;
  title: string;
  description: string;
  incidentType: string;
  priority: string;
  timestampSeconds: number;
  timestampIso: string;
  confidence: number;
  cameraId?: string | null;
  location: string;
  frameNumber: number;
  metadata: Record<string, unknown>;
};

type BackendMlAnalysisResult = {
  summary: MlAnalysisResult['summary'];
  events: BackendMlEvent[];
};

type AuthResponse = {
  message: string;
  user: BackendUser;
};

const roleMap: Record<string, UserRole> = {
  ADMIN: 'admin',
  USER: 'user',
};

const incidentStatusMap: Record<string, IncidentStatus> = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
};

const incidentTypeMap: Record<string, IncidentType> = {
  THEFT: 'Theft',
  TRESPASSING: 'Trespassing',
  FIRE: 'Fire',
  VANDALISM: 'Vandalism',
  SUSPICIOUS_ACTIVITY: 'Suspicious Activity',
  ACCIDENT: 'Accident',
  OTHER: 'Other',
};

const cameraStatusMap: Record<string, Camera['status']> = {
  ONLINE: 'Online',
  OFFLINE: 'Offline',
  MAINTENANCE: 'Maintenance',
};

const notificationTypeMap: Record<string, Notification['type']> = {
  INCIDENT: 'incident',
  ASSIGNMENT: 'assignment',
  STATUS: 'status',
  ALERT: 'alert',
};

const priorityMap: Record<string, Incident['priority']> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
};

const reverseRoleMap: Record<UserRole, string> = {
  admin: 'ADMIN',
  user: 'USER',
};

const reverseStatusMap: Record<IncidentStatus, string> = {
  'Pending': 'PENDING',
  'In Progress': 'IN_PROGRESS',
  'Resolved': 'RESOLVED',
};

const reverseTypeMap: Record<IncidentType, string> = {
  'Theft': 'THEFT',
  'Trespassing': 'TRESPASSING',
  'Fire': 'FIRE',
  'Vandalism': 'VANDALISM',
  'Suspicious Activity': 'SUSPICIOUS_ACTIVITY',
  'Accident': 'ACCIDENT',
  'Other': 'OTHER',
};

const reversePriorityMap: Record<Incident['priority'], string> = {
  'Low': 'LOW',
  'Medium': 'MEDIUM',
  'High': 'HIGH',
  'Critical': 'CRITICAL',
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    const detail = error?.details?.[0] || error?.message || 'Request failed';
    throw new Error(detail);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

async function requestMl<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${ML_API_BASE_URL}${path}`, init);

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    const detail = error?.detail || error?.message || 'ML request failed';
    throw new Error(detail);
  }

  return response.json() as Promise<T>;
}

function mapUser(user: BackendUser): User {
  return {
    id: String(user.id),
    name: user.name,
    email: user.email,
    role: roleMap[user.role] || 'user',
    avatar: user.avatar,
  };
}

function mapIncident(incident: BackendIncident): Incident {
  return {
    id: incident.id,
    title: incident.title,
    description: incident.description,
    type: incidentTypeMap[incident.type] || 'Other',
    location: incident.location,
    timestamp: incident.timestamp,
    status: incidentStatusMap[incident.status] || 'Pending',
    assignedTo: incident.assignedTo != null ? String(incident.assignedTo) : undefined,
    reportedBy: String(incident.reportedBy),
    cameraId: incident.cameraId || undefined,
    priority: priorityMap[incident.priority] || 'Medium',
    images: incident.images || [],
  };
}

function mapNotification(notification: BackendNotification): Notification {
  return {
    id: notification.id,
    title: notification.title,
    message: notification.message,
    timestamp: notification.timestamp,
    read: notification.read,
    type: notificationTypeMap[notification.type] || 'incident',
    incidentId: notification.incidentId || undefined,
  };
}

function mapMlEvent(event: BackendMlEvent): MlDetectionEvent {
  return {
    eventType: event.eventType,
    title: event.title,
    description: event.description,
    incidentType: incidentTypeMap[event.incidentType] || 'Other',
    priority: priorityMap[event.priority] || 'Medium',
    timestampSeconds: event.timestampSeconds,
    timestampIso: event.timestampIso,
    confidence: event.confidence,
    cameraId: event.cameraId || undefined,
    location: event.location,
    frameNumber: event.frameNumber,
    metadata: event.metadata || {},
  };
}

export const api = {
  storageKey: USER_STORAGE_KEY,

  getStoredUser(): User | null {
    const stored = localStorage.getItem(USER_STORAGE_KEY);
    return stored ? JSON.parse(stored) as User : null;
  },

  setStoredUser(user: User | null) {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      return;
    }
    localStorage.removeItem(USER_STORAGE_KEY);
  },

  async login(email: string, password: string): Promise<User> {
    const response = await request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return mapUser(response.user);
  },

  async register(name: string, email: string, password: string, role: UserRole): Promise<User> {
    const response = await request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role: reverseRoleMap[role] }),
    });
    return mapUser(response.user);
  },

  async getUsers(role?: 'user'): Promise<User[]> {
    const suffix = role ? `?role=${role}` : '';
    const users = await request<BackendUser[]>(`/users${suffix}`);
    return users.map(mapUser);
  },

  async getCameras(): Promise<Camera[]> {
    const cameras = await request<Array<{ id: string; name: string; location: string; status: string; streamUrl?: string }>>('/cameras');
    return cameras.map(camera => ({
      id: camera.id,
      name: camera.name,
      location: camera.location,
      status: cameraStatusMap[camera.status] || 'Offline',
      streamUrl: camera.streamUrl,
    }));
  },

  async getIncidents(): Promise<Incident[]> {
    const incidents = await request<BackendIncident[]>('/incidents');
    return incidents.map(mapIncident);
  },

  async getNotifications(): Promise<Notification[]> {
    const notifications = await request<BackendNotification[]>('/notifications');
    return notifications.map(mapNotification);
  },

  async getDashboardSummary(): Promise<DashboardSummary> {
    return request<DashboardSummary>('/dashboard/summary');
  },

  async createIncident(incident: Omit<Incident, 'id'>): Promise<Incident> {
    const created = await request<BackendIncident>('/incidents', {
      method: 'POST',
      body: JSON.stringify({
        title: incident.title,
        description: incident.description,
        type: reverseTypeMap[incident.type],
        location: incident.location,
        timestamp: incident.timestamp,
        reportedBy: Number(incident.reportedBy),
        cameraId: incident.cameraId || null,
        priority: reversePriorityMap[incident.priority],
        images: incident.images || [],
      }),
    });
    return mapIncident(created);
  },

  async updateIncidentStatus(id: string, status: IncidentStatus): Promise<Incident> {
    const updated = await request<BackendIncident>(`/incidents/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: reverseStatusMap[status] }),
    });
    return mapIncident(updated);
  },

  async assignIncident(id: string, userId: string): Promise<Incident> {
    const updated = await request<BackendIncident>(`/incidents/${id}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ userId: Number(userId) }),
    });
    return mapIncident(updated);
  },

  async markNotificationRead(id: string): Promise<Notification> {
    const notification = await request<BackendNotification>(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
    return mapNotification(notification);
  },

  async markAllNotificationsRead(): Promise<void> {
    await request<void>('/notifications/read-all', {
      method: 'PATCH',
    });
  },

  async analyzeVideo(file: File, options: MlAnalysisOptions): Promise<MlAnalysisResult> {
    const formData = new FormData();
    formData.append('video', file);
    formData.append('options', JSON.stringify(options));

    const result = await requestMl<BackendMlAnalysisResult>('/analyze/upload', {
      method: 'POST',
      body: formData,
    });

    return {
      summary: result.summary,
      events: result.events.map(mapMlEvent),
    };
  },

  async getMlAnalyses(): Promise<MlAnalysisResult[]> {
    const analyses = await requestMl<BackendMlAnalysisResult[]>('/analyses');
    return analyses.map(result => ({
      summary: result.summary,
      events: result.events.map(mapMlEvent),
    }));
  },

  async getMlReportSummary(): Promise<MlReportSummary> {
    return requestMl<MlReportSummary>('/reports/summary');
  },
};
