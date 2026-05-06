package com.cctv.incidentflagging.service;

import com.cctv.incidentflagging.dto.NotificationDto;
import com.cctv.incidentflagging.exception.ResourceNotFoundException;
import com.cctv.incidentflagging.model.AppNotification;
import com.cctv.incidentflagging.model.AppUser;
import com.cctv.incidentflagging.model.Incident;
import com.cctv.incidentflagging.model.NotificationType;
import com.cctv.incidentflagging.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final ApiMapper apiMapper;

    public NotificationService(NotificationRepository notificationRepository, ApiMapper apiMapper) {
        this.notificationRepository = notificationRepository;
        this.apiMapper = apiMapper;
    }

    public List<NotificationDto> getAllNotifications() {
        return notificationRepository.findAllByOrderByTimestampDesc().stream()
                .map(apiMapper::toNotificationDto)
                .toList();
    }

    public long getUnreadCount() {
        return notificationRepository.countByIsReadFalse();
    }

    @Transactional
    public NotificationDto markAsRead(String id) {
        AppNotification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with id: " + id));
        notification.setRead(true);
        return apiMapper.toNotificationDto(notification);
    }

    @Transactional
    public void markAllAsRead() {
        notificationRepository.findAll().forEach(notification -> notification.setRead(true));
    }

    public void createNotification(String title, String message, NotificationType type, Incident incident, AppUser recipient) {
        AppNotification notification = new AppNotification();
        notification.setId(generateNotificationId());
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setTimestamp(LocalDateTime.now());
        notification.setRead(false);
        notification.setType(type);
        notification.setIncident(incident);
        notification.setRecipient(recipient);
        notificationRepository.save(notification);
    }

    private String generateNotificationId() {
        int nextSequence = notificationRepository.findTopByOrderByIdDesc()
                .map(AppNotification::getId)
                .map(this::extractNumericSuffix)
                .orElse(0) + 1;
        return "N" + nextSequence;
    }

    private int extractNumericSuffix(String value) {
        return Integer.parseInt(value.replaceAll("\\D", ""));
    }
}
