package com.cctv.incidentflagging.service;

import com.cctv.incidentflagging.dto.CameraDto;
import com.cctv.incidentflagging.exception.ResourceNotFoundException;
import com.cctv.incidentflagging.model.Camera;
import com.cctv.incidentflagging.model.CameraStatus;
import com.cctv.incidentflagging.repository.CameraRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CameraService {

    private final CameraRepository cameraRepository;
    private final ApiMapper apiMapper;

    public CameraService(CameraRepository cameraRepository, ApiMapper apiMapper) {
        this.cameraRepository = cameraRepository;
        this.apiMapper = apiMapper;
    }

    public List<CameraDto> getAllCameras() {
        return cameraRepository.findAll().stream()
                .map(apiMapper::toCameraDto)
                .toList();
    }

    public Camera getCameraEntity(String cameraId) {
        return cameraRepository.findById(cameraId)
                .orElseThrow(() -> new ResourceNotFoundException("Camera not found with id: " + cameraId));
    }

    public long getOnlineCameraCount() {
        return cameraRepository.findAll().stream()
                .filter(camera -> camera.getStatus() == CameraStatus.ONLINE)
                .count();
    }

    public long getTotalCameras() {
        return cameraRepository.count();
    }
}
