package com.cctv.incidentflagging.dto;

public record CameraDto(
        String id,
        String name,
        String location,
        String status,
        String streamUrl
) {
}
