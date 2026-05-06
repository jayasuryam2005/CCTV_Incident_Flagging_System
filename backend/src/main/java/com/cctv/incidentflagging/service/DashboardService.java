package com.cctv.incidentflagging.service;

import com.cctv.incidentflagging.dto.DashboardSummaryDto;
import com.cctv.incidentflagging.model.IncidentStatus;
import com.cctv.incidentflagging.model.UserRole;
import com.cctv.incidentflagging.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class DashboardService {

    private final IncidentService incidentService;
    private final CameraService cameraService;
    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public DashboardService(IncidentService incidentService,
                            CameraService cameraService,
                            NotificationService notificationService,
                            UserRepository userRepository) {
        this.incidentService = incidentService;
        this.cameraService = cameraService;
        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    public DashboardSummaryDto getSummary() {
        return new DashboardSummaryDto(
                incidentService.getAllIncidents(null, null, null).size(),
                incidentService.countByStatus(IncidentStatus.PENDING),
                incidentService.countByStatus(IncidentStatus.IN_PROGRESS),
                incidentService.countByStatus(IncidentStatus.RESOLVED),
                cameraService.getOnlineCameraCount(),
                cameraService.getTotalCameras(),
                userRepository.findByRoleOrderByNameAsc(UserRole.USER).size(),
                notificationService.getUnreadCount()
        );
    }
}
