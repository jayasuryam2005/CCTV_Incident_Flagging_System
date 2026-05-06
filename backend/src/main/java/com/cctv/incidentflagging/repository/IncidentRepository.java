package com.cctv.incidentflagging.repository;

import com.cctv.incidentflagging.model.Incident;
import com.cctv.incidentflagging.model.IncidentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface IncidentRepository extends JpaRepository<Incident, String> {
    Optional<Incident> findTopByOrderByIdDesc();
    long countByStatus(IncidentStatus status);
    List<Incident> findAllByOrderByTimestampDesc();
}
