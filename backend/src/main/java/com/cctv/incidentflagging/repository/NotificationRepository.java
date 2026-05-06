package com.cctv.incidentflagging.repository;

import com.cctv.incidentflagging.model.AppNotification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository extends JpaRepository<AppNotification, String> {
    Optional<AppNotification> findTopByOrderByIdDesc();
    List<AppNotification> findAllByOrderByTimestampDesc();
    long countByIsReadFalse();
}
