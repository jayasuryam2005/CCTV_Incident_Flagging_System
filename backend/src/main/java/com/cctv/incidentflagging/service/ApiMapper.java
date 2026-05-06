package com.cctv.incidentflagging.service;

import com.cctv.incidentflagging.dto.CameraDto;
import com.cctv.incidentflagging.dto.IncidentDto;
import com.cctv.incidentflagging.dto.NotificationDto;
import com.cctv.incidentflagging.dto.UserDto;
import com.cctv.incidentflagging.model.AppNotification;
import com.cctv.incidentflagging.model.AppUser;
import com.cctv.incidentflagging.model.Camera;
import com.cctv.incidentflagging.model.Incident;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ApiMapper {

    public UserDto toUserDto(AppUser user) {
        return new UserDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole().name(),
                user.getAvatar()
        );
    }

    public CameraDto toCameraDto(Camera camera) {
        return new CameraDto(
                camera.getId(),
                camera.getName(),
                camera.getLocation(),
                camera.getStatus().name(),
                camera.getStreamUrl()
        );
    }

    public IncidentDto toIncidentDto(Incident incident) {
        List<String> images = incident.getImageUrls() == null ? List.of() : incident.getImageUrls();
        return new IncidentDto(
                incident.getId(),
                incident.getTitle(),
                incident.getDescription(),
                incident.getType().name(),
                incident.getLocation(),
                incident.getTimestamp(),
                incident.getStatus().name(),
                incident.getAssignedTo() != null ? incident.getAssignedTo().getId() : null,
                incident.getAssignedTo() != null ? incident.getAssignedTo().getName() : null,
                incident.getReportedBy() != null ? incident.getReportedBy().getId() : null,
                incident.getReportedBy() != null ? incident.getReportedBy().getName() : null,
                incident.getCamera() != null ? incident.getCamera().getId() : null,
                incident.getPriority().name(),
                images
        );
    }

    public NotificationDto toNotificationDto(AppNotification notification) {
        return new NotificationDto(
                notification.getId(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getTimestamp(),
                notification.isRead(),
                notification.getType().name(),
                notification.getIncident() != null ? notification.getIncident().getId() : null
        );
    }
}
