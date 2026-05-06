package com.cctv.incidentflagging.controller;

import com.cctv.incidentflagging.dto.IncidentAssignRequest;
import com.cctv.incidentflagging.dto.IncidentCreateRequest;
import com.cctv.incidentflagging.dto.IncidentDto;
import com.cctv.incidentflagging.dto.IncidentStatusUpdateRequest;
import com.cctv.incidentflagging.model.IncidentStatus;
import com.cctv.incidentflagging.model.IncidentType;
import com.cctv.incidentflagging.service.IncidentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/incidents")
public class IncidentController {

    private final IncidentService incidentService;

    public IncidentController(IncidentService incidentService) {
        this.incidentService = incidentService;
    }

    @GetMapping
    public List<IncidentDto> getIncidents(@RequestParam(required = false) String search,
                                          @RequestParam(required = false) IncidentStatus status,
                                          @RequestParam(required = false) IncidentType type) {
        return incidentService.getAllIncidents(search, status, type);
    }

    @GetMapping("/{id}")
    public IncidentDto getIncident(@PathVariable String id) {
        return incidentService.getIncidentById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public IncidentDto createIncident(@Valid @RequestBody IncidentCreateRequest request) {
        return incidentService.createIncident(request);
    }

    @PatchMapping("/{id}/status")
    public IncidentDto updateStatus(@PathVariable String id,
                                    @Valid @RequestBody IncidentStatusUpdateRequest request) {
        return incidentService.updateStatus(id, request);
    }

    @PatchMapping("/{id}/assign")
    public IncidentDto assignIncident(@PathVariable String id,
                                      @Valid @RequestBody IncidentAssignRequest request) {
        return incidentService.assignIncident(id, request);
    }
}
