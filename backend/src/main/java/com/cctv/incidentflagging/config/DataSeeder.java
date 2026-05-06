package com.cctv.incidentflagging.config;

import com.cctv.incidentflagging.model.AppNotification;
import com.cctv.incidentflagging.model.AppUser;
import com.cctv.incidentflagging.model.Camera;
import com.cctv.incidentflagging.model.CameraStatus;
import com.cctv.incidentflagging.model.Incident;
import com.cctv.incidentflagging.model.IncidentStatus;
import com.cctv.incidentflagging.model.IncidentType;
import com.cctv.incidentflagging.model.NotificationType;
import com.cctv.incidentflagging.model.PriorityLevel;
import com.cctv.incidentflagging.model.UserRole;
import com.cctv.incidentflagging.repository.CameraRepository;
import com.cctv.incidentflagging.repository.IncidentRepository;
import com.cctv.incidentflagging.repository.NotificationRepository;
import com.cctv.incidentflagging.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedDatabase(UserRepository userRepository,
                                   CameraRepository cameraRepository,
                                   IncidentRepository incidentRepository,
                                   NotificationRepository notificationRepository,
                                   PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.count() > 0 || cameraRepository.count() > 0 || incidentRepository.count() > 0) {
                return;
            }

            AppUser admin = createUser("Admin User", "admin@cctv.com", "admin123", UserRole.ADMIN, passwordEncoder);
            AppUser john = createUser("John Monitor", "john@cctv.com", "john123", UserRole.USER, passwordEncoder);
            AppUser sarah = createUser("Sarah Watch", "sarah@cctv.com", "sarah123", UserRole.USER, passwordEncoder);
            AppUser mike = createUser("Mike Guard", "mike@cctv.com", "mike123", UserRole.USER, passwordEncoder);
            userRepository.saveAll(List.of(admin, john, sarah, mike));

            Camera cam1 = createCamera("CAM-001", "Main Entrance", "Building A - Ground Floor", CameraStatus.ONLINE);
            Camera cam2 = createCamera("CAM-002", "Parking Lot A", "Outdoor - North", CameraStatus.ONLINE);
            Camera cam3 = createCamera("CAM-003", "Warehouse East", "Building C - Floor 1", CameraStatus.ONLINE);
            Camera cam4 = createCamera("CAM-004", "Lobby", "Building A - Ground Floor", CameraStatus.ONLINE);
            Camera cam5 = createCamera("CAM-005", "Server Room", "Building B - Basement", CameraStatus.OFFLINE);
            Camera cam6 = createCamera("CAM-006", "Back Gate", "Outdoor - South", CameraStatus.ONLINE);
            Camera cam7 = createCamera("CAM-007", "Stairwell B2", "Building B - Floor 2", CameraStatus.MAINTENANCE);
            Camera cam8 = createCamera("CAM-008", "Loading Dock", "Building C - Ground Floor", CameraStatus.ONLINE);
            Camera cam9 = createCamera("CAM-009", "Rooftop", "Building A - Roof", CameraStatus.ONLINE);
            cameraRepository.saveAll(List.of(cam1, cam2, cam3, cam4, cam5, cam6, cam7, cam8, cam9));

            Incident inc1 = createIncident("INC-001", "Unauthorized Entry Detected",
                    "Individual entered through back gate without authorization badge. Subject wearing dark clothing, face partially obscured.",
                    IncidentType.TRESPASSING, "Building A - Back Gate", LocalDateTime.of(2026, 4, 6, 14, 23),
                    IncidentStatus.PENDING, null, john, cam6, PriorityLevel.HIGH);
            Incident inc2 = createIncident("INC-002", "Smoke Detected in Warehouse",
                    "Smoke visible in the east warehouse area near storage racks. No visible flames. Could be electrical.",
                    IncidentType.FIRE, "Building C - Warehouse East", LocalDateTime.of(2026, 4, 6, 13, 45),
                    IncidentStatus.IN_PROGRESS, sarah, john, cam3, PriorityLevel.CRITICAL);
            Incident inc3 = createIncident("INC-003", "Vehicle Break-in Attempt",
                    "Suspicious individual attempting to open car doors in Parking Lot A. White sedan, row 3.",
                    IncidentType.THEFT, "Parking Lot A - North", LocalDateTime.of(2026, 4, 6, 11, 12),
                    IncidentStatus.RESOLVED, mike, john, cam2, PriorityLevel.MEDIUM);
            Incident inc4 = createIncident("INC-004", "Graffiti on Building Wall",
                    "New graffiti discovered on the east wall of Building B. Appears fresh.",
                    IncidentType.VANDALISM, "Building B - East Wall", LocalDateTime.of(2026, 4, 5, 8, 30),
                    IncidentStatus.PENDING, null, sarah, null, PriorityLevel.LOW);
            Incident inc5 = createIncident("INC-005", "Loitering Near Server Room",
                    "Unknown individual loitering near the server room entrance for over 30 minutes.",
                    IncidentType.SUSPICIOUS_ACTIVITY, "Building B - Basement", LocalDateTime.of(2026, 4, 6, 9, 50),
                    IncidentStatus.IN_PROGRESS, john, sarah, cam5, PriorityLevel.HIGH);
            Incident inc6 = createIncident("INC-006", "Slip and Fall at Loading Dock",
                    "Worker slipped on wet surface at loading dock. Medical team has been notified.",
                    IncidentType.ACCIDENT, "Building C - Loading Dock", LocalDateTime.of(2026, 4, 6, 7, 15),
                    IncidentStatus.RESOLVED, mike, john, cam8, PriorityLevel.MEDIUM);
            incidentRepository.saveAll(List.of(inc1, inc2, inc3, inc4, inc5, inc6));

            notificationRepository.saveAll(List.of(
                    createNotification("N1", "New Incident Flagged", "Unauthorized entry detected at Back Gate",
                            LocalDateTime.of(2026, 4, 6, 14, 23), false, NotificationType.INCIDENT, inc1, null),
                    createNotification("N2", "Critical Alert", "Smoke detected in Warehouse East",
                            LocalDateTime.of(2026, 4, 6, 13, 45), false, NotificationType.ALERT, inc2, null),
                    createNotification("N3", "Incident Assigned", "You have been assigned to INC-005",
                            LocalDateTime.of(2026, 4, 6, 9, 55), true, NotificationType.ASSIGNMENT, inc5, john),
                    createNotification("N4", "Status Updated", "INC-003 has been resolved",
                            LocalDateTime.of(2026, 4, 6, 12, 0), true, NotificationType.STATUS, inc3, null)
            ));
        };
    }

    private AppUser createUser(String name, String email, String password, UserRole role, PasswordEncoder passwordEncoder) {
        AppUser user = new AppUser();
        user.setName(name);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role);
        return user;
    }

    private Camera createCamera(String id, String name, String location, CameraStatus status) {
        Camera camera = new Camera();
        camera.setId(id);
        camera.setName(name);
        camera.setLocation(location);
        camera.setStatus(status);
        camera.setStreamUrl("rtsp://localhost/" + id.toLowerCase());
        return camera;
    }

    private Incident createIncident(String id, String title, String description, IncidentType type, String location,
                                    LocalDateTime timestamp, IncidentStatus status, AppUser assignedTo,
                                    AppUser reportedBy, Camera camera, PriorityLevel priority) {
        Incident incident = new Incident();
        incident.setId(id);
        incident.setTitle(title);
        incident.setDescription(description);
        incident.setType(type);
        incident.setLocation(location);
        incident.setTimestamp(timestamp);
        incident.setStatus(status);
        incident.setAssignedTo(assignedTo);
        incident.setReportedBy(reportedBy);
        incident.setCamera(camera);
        incident.setPriority(priority);
        return incident;
    }

    private AppNotification createNotification(String id, String title, String message, LocalDateTime timestamp,
                                               boolean read, NotificationType type, Incident incident, AppUser recipient) {
        AppNotification notification = new AppNotification();
        notification.setId(id);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setTimestamp(timestamp);
        notification.setRead(read);
        notification.setType(type);
        notification.setIncident(incident);
        notification.setRecipient(recipient);
        return notification;
    }
}
