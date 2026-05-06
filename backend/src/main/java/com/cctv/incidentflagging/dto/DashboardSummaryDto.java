package com.cctv.incidentflagging.dto;

public record DashboardSummaryDto(
        long totalIncidents,
        long pendingIncidents,
        long inProgressIncidents,
        long resolvedIncidents,
        long onlineCameras,
        long totalCameras,
        long personnelCount,
        long unreadNotifications
) {
}
