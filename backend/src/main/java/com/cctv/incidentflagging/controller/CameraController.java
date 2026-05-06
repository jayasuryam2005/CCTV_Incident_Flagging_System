package com.cctv.incidentflagging.controller;

import com.cctv.incidentflagging.dto.CameraDto;
import com.cctv.incidentflagging.service.CameraService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/cameras")
public class CameraController {

    private final CameraService cameraService;

    public CameraController(CameraService cameraService) {
        this.cameraService = cameraService;
    }

    @GetMapping
    public List<CameraDto> getAllCameras() {
        return cameraService.getAllCameras();
    }
}
