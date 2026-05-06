package com.cctv.incidentflagging.service;

import com.cctv.incidentflagging.dto.IncidentAssignRequest;
import com.cctv.incidentflagging.dto.IncidentCreateRequest;
import com.cctv.incidentflagging.dto.IncidentDto;
import com.cctv.incidentflagging.dto.IncidentStatusUpdateRequest;
import com.cctv.incidentflagging.exception.ResourceNotFoundException;
import com.cctv.incidentflagging.model.AppUser;
import com.cctv.incidentflagging.model.Camera;
import com.cctv.incidentflagging.model.Incident;
import com.cctv.incidentflagging.model.IncidentStatus;
import com.cctv.incidentflagging.model.IncidentType;
import com.cctv.incidentflagging.model.NotificationType;
import com.cctv.incidentflagging.repository.IncidentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class IncidentService {

    private final IncidentRepository incidentRepository;
    private final UserService userService;
    private final CameraService cameraService;
    private final NotificationService notificationService;
    private final ApiMapper apiMapper;

    public IncidentService(IncidentRepository incidentRepository,
                           UserService userService,
                           CameraService cameraService,
                           NotificationService notificationService,
                           ApiMapper apiMapper) {
        this.incidentRepository = incidentRepository;
        this.userService = userService;
        this.cameraService = cameraService;
        this.notificationService = notificationService;
        this.apiMapper = apiMapper;
    }

    public List<IncidentDto> getAllIncidents(String search, IncidentStatus status, IncidentType type) {
        return incidentRepository.findAllByOrderByTimestampDesc().stream()
                .filter(incident -> matchesSearch(incident, search))
                .filter(incident -> status == null || incident.getStatus() == status)
                .filter(incident -> type == null || incident.getType() == type)
                .sorted(Comparator.comparing(Incident::getTimestamp).reversed())
                .map(apiMapper::toIncidentDto)
                .toList();
    }

    public IncidentDto getIncidentById(String id) {
        return apiMapper.toIncidentDto(getIncidentEntity(id));
    }

    public long countByStatus(IncidentStatus status) {
        return incidentRepository.countByStatus(status);
    }

    @Transactional
    public IncidentDto createIncident(IncidentCreateRequest request) {
        AppUser reportedBy = userService.getEntityById(request.reportedBy());
        Camera camera = request.cameraId() == null || request.cameraId().isBlank()
                ? null
                : cameraService.getCameraEntity(request.cameraId());

        Incident incident = new Incident();
        incident.setId(generateIncidentId());
        incident.setTitle(request.title());
        incident.setDescription(request.description());
        incident.setType(request.type());
        incident.setLocation(request.location());
        incident.setTimestamp(request.timestamp() != null ? request.timestamp() : LocalDateTime.now());
        incident.setStatus(IncidentStatus.PENDING);
        incident.setReportedBy(reportedBy);
        incident.setCamera(camera);
        incident.setPriority(request.priority());
        incident.setImageUrls(request.images() == null ? new ArrayList<>() : new ArrayList<>(request.images()));

        Incident savedIncident = incidentRepository.save(incident);

        notificationService.createNotification(
                "New Incident Flagged",
                savedIncident.getTitle(),
                savedIncident.getPriority().name().equals("CRITICAL") ? NotificationType.ALERT : NotificationType.INCIDENT,
                savedIncident,
                null
        );

        return apiMapper.toIncidentDto(savedIncident);
    }

    @Transactional
    public IncidentDto updateStatus(String incidentId, IncidentStatusUpdateRequest request) {
        Incident incident = getIncidentEntity(incidentId);
        incident.setStatus(request.status());

        notificationService.createNotification(
                "Status Updated",
                incident.getId() + " status changed to " + request.status().name(),
                NotificationType.STATUS,
                incident,
                incident.getAssignedTo()
        );

        return apiMapper.toIncidentDto(incident);
    }

    @Transactional
    public IncidentDto assignIncident(String incidentId, IncidentAssignRequest request) {
        Incident incident = getIncidentEntity(incidentId);
        AppUser assignee = userService.getEntityById(request.userId());
        incident.setAssignedTo(assignee);
        incident.setStatus(IncidentStatus.IN_PROGRESS);

        notificationService.createNotification(
                "Incident Assigned",
                incident.getId() + " has been assigned to " + assignee.getName(),
                NotificationType.ASSIGNMENT,
                incident,
                assignee
        );

        return apiMapper.toIncidentDto(incident);
    }

    public Incident getIncidentEntity(String id) {
        return incidentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Incident not found with id: " + id));
    }

    private boolean matchesSearch(Incident incident, String search) {
        if (search == null || search.isBlank()) {
            return true;
        }

        String term = search.toLowerCase();
        return incident.getId().toLowerCase().contains(term)
                || incident.getTitle().toLowerCase().contains(term)
                || incident.getLocation().toLowerCase().contains(term);
    }

    private String generateIncidentId() {
        int nextSequence = incidentRepository.findTopByOrderByIdDesc()
                .map(Incident::getId)
                .map(this::extractNumericSuffix)
                .orElse(0) + 1;
        return "INC-" + String.format("%03d", nextSequence);
    }

    private int extractNumericSuffix(String value) {
        return Integer.parseInt(value.replaceAll("\\D", ""));
    }
}
