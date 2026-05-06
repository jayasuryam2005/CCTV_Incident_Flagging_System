package com.cctv.incidentflagging.dto;

import com.cctv.incidentflagging.model.IncidentStatus;
import jakarta.validation.constraints.NotNull;

public record IncidentStatusUpdateRequest(
        @NotNull IncidentStatus status
) {
}
