package com.cctv.incidentflagging.dto;

public record AuthResponse(
        String message,
        UserDto user
) {
}
