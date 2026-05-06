package com.cctv.incidentflagging.repository;

import com.cctv.incidentflagging.model.Camera;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CameraRepository extends JpaRepository<Camera, String> {
}
