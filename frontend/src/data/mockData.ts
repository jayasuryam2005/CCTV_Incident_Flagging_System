import { User, Incident, Camera, Notification } from '@/types';

export const mockUsers: User[] = [
  { id: '1', name: 'Admin User', email: 'admin@cctv.com', role: 'admin' },
  { id: '2', name: 'John Monitor', email: 'john@cctv.com', role: 'user' },
  { id: '3', name: 'Sarah Watch', email: 'sarah@cctv.com', role: 'user' },
  { id: '4', name: 'Mike Guard', email: 'mike@cctv.com', role: 'user' },
];

export const mockCameras: Camera[] = [
  { id: 'CAM-001', name: 'Main Entrance', location: 'Building A - Ground Floor', status: 'Online' },
  { id: 'CAM-002', name: 'Parking Lot A', location: 'Outdoor - North', status: 'Online' },
  { id: 'CAM-003', name: 'Warehouse East', location: 'Building C - Floor 1', status: 'Online' },
  { id: 'CAM-004', name: 'Lobby', location: 'Building A - Ground Floor', status: 'Online' },
  { id: 'CAM-005', name: 'Server Room', location: 'Building B - Basement', status: 'Offline' },
  { id: 'CAM-006', name: 'Back Gate', location: 'Outdoor - South', status: 'Online' },
  { id: 'CAM-007', name: 'Stairwell B2', location: 'Building B - Floor 2', status: 'Maintenance' },
  { id: 'CAM-008', name: 'Loading Dock', location: 'Building C - Ground Floor', status: 'Online' },
  { id: 'CAM-009', name: 'Rooftop', location: 'Building A - Roof', status: 'Online' },
];

export const mockIncidents: Incident[] = [
  {
    id: 'INC-001', title: 'Unauthorized Entry Detected', description: 'Individual entered through back gate without authorization badge. Subject wearing dark clothing, face partially obscured.',
    type: 'Trespassing', location: 'Building A - Back Gate', timestamp: '2026-04-06T14:23:00', status: 'Pending',
    reportedBy: '2', cameraId: 'CAM-006', priority: 'High',
  },
  {
    id: 'INC-002', title: 'Smoke Detected in Warehouse', description: 'Smoke visible in the east warehouse area near storage racks. No visible flames. Could be electrical.',
    type: 'Fire', location: 'Building C - Warehouse East', timestamp: '2026-04-06T13:45:00', status: 'In Progress',
    assignedTo: '3', reportedBy: '2', cameraId: 'CAM-003', priority: 'Critical',
  },
  {
    id: 'INC-003', title: 'Vehicle Break-in Attempt', description: 'Suspicious individual attempting to open car doors in Parking Lot A. White sedan, row 3.',
    type: 'Theft', location: 'Parking Lot A - North', timestamp: '2026-04-06T11:12:00', status: 'Resolved',
    assignedTo: '4', reportedBy: '2', cameraId: 'CAM-002', priority: 'Medium',
  },
  {
    id: 'INC-004', title: 'Graffiti on Building Wall', description: 'New graffiti discovered on the east wall of Building B. Appears fresh.',
    type: 'Vandalism', location: 'Building B - East Wall', timestamp: '2026-04-05T08:30:00', status: 'Pending',
    reportedBy: '3', priority: 'Low',
  },
  {
    id: 'INC-005', title: 'Loitering Near Server Room', description: 'Unknown individual loitering near the server room entrance for over 30 minutes.',
    type: 'Suspicious Activity', location: 'Building B - Basement', timestamp: '2026-04-06T09:50:00', status: 'In Progress',
    assignedTo: '2', reportedBy: '3', cameraId: 'CAM-005', priority: 'High',
  },
  {
    id: 'INC-006', title: 'Slip and Fall at Loading Dock', description: 'Worker slipped on wet surface at loading dock. Medical team has been notified.',
    type: 'Accident', location: 'Building C - Loading Dock', timestamp: '2026-04-06T07:15:00', status: 'Resolved',
    assignedTo: '4', reportedBy: '2', cameraId: 'CAM-008', priority: 'Medium',
  },
];

export const mockNotifications: Notification[] = [
  { id: 'N1', title: 'New Incident Flagged', message: 'Unauthorized entry detected at Back Gate', timestamp: '2026-04-06T14:23:00', read: false, type: 'incident', incidentId: 'INC-001' },
  { id: 'N2', title: 'Critical Alert', message: 'Smoke detected in Warehouse East', timestamp: '2026-04-06T13:45:00', read: false, type: 'alert', incidentId: 'INC-002' },
  { id: 'N3', title: 'Incident Assigned', message: 'You have been assigned to INC-005', timestamp: '2026-04-06T09:55:00', read: true, type: 'assignment', incidentId: 'INC-005' },
  { id: 'N4', title: 'Status Updated', message: 'INC-003 has been resolved', timestamp: '2026-04-06T12:00:00', read: true, type: 'status', incidentId: 'INC-003' },
];
