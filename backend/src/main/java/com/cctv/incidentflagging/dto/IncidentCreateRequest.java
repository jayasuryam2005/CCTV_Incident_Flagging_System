package com.cctv.incidentflagging.dto;

import com.cctv.incidentflagging.model.IncidentType;
import com.cctv.incidentflagging.model.PriorityLevel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.List;

public record IncidentCreateRequest(
        @NotBlank String title,
        @NotBlank String description,
        @NotNull IncidentType type,
        @NotBlank String location,
        LocalDateTime timestamp,
        @NotNull Long reportedBy,
        String cameraId,
        @NotNull PriorityLevel priority,
        List<String> images
) {
}
