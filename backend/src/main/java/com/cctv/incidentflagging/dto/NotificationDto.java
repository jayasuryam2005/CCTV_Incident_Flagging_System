package com.cctv.incidentflagging.dto;

import java.time.LocalDateTime;

public record NotificationDto(
        String id,
        String title,
        String message,
        LocalDateTime timestamp,
        boolean read,
        String type,
        String incidentId
) {
}
