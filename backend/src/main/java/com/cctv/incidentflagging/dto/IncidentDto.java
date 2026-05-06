package com.cctv.incidentflagging.dto;

import java.time.LocalDateTime;
import java.util.List;

public record IncidentDto(
        String id,
        String title,
        String description,
        String type,
        String location,
        LocalDateTime timestamp,
        String status,
        Long assignedTo,
        String assignedToName,
        Long reportedBy,
        String reportedByName,
        String cameraId,
        String priority,
        List<String> images
) {
}
