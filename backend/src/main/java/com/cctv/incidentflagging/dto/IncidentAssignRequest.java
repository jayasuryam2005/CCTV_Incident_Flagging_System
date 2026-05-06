package com.cctv.incidentflagging.dto;

import jakarta.validation.constraints.NotNull;

public record IncidentAssignRequest(
        @NotNull Long userId
) {
}
