package com.example.demo.controller;

import com.example.demo.dto.AdverseEventDto;
import com.example.demo.entity.AdverseEvent;
import com.example.demo.entity.AdverseEvent.Severity;
import com.example.demo.service.SafetyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/safety")
@CrossOrigin(origins = "*")
public class SafetyController {

    private final SafetyService safetyService;

    public SafetyController(SafetyService safetyService) {
        this.safetyService = safetyService;
    }

    /**
     * Report Adverse Event
     */
    @PreAuthorize("hasAnyRole('CLINICAL_INVESTIGATOR','TRIAL_PARTICIPANT')")
    @PostMapping("/adverse-events")
    public ResponseEntity<AdverseEvent> reportEvent(
            @Valid @RequestBody AdverseEventDto request) {

        AdverseEvent event =
                safetyService.reportAdverseEvent(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(event);
    }

    /**
     * Get All Adverse Events
     */
    @GetMapping(value = {"", "/adverse-events"})
    public ResponseEntity<List<AdverseEvent>> getAllEvents() {
        return ResponseEntity.ok(
                safetyService.getAllEvents()
        );
    }

    /**
     * Update Adverse Event
     */
    @PreAuthorize("hasRole('CLINICAL_INVESTIGATOR')")
    @PutMapping(value = {"/{id}", "/adverse-events/{id}"})
    public ResponseEntity<AdverseEvent> updateEvent(
            @PathVariable Long id,
            @Valid @RequestBody AdverseEventDto request) {

        return ResponseEntity.ok(
                safetyService.updateEvent(id, request)
        );
    }

    /**
     * Get Event by Id
     * Authenticated users only (no @PreAuthorize as per SRS)
     */
    @GetMapping("/adverse-events/{id}")
    public ResponseEntity<AdverseEvent> getEvent(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                safetyService.getAdverseEvent(id)
        );
    }

    /**
     * Get Events by Enrollment
     * Authenticated users only
     */
    @GetMapping("/adverse-events/enrollment/{enrollmentId}")
    public ResponseEntity<List<AdverseEvent>> getByEnrollment(
            @PathVariable Long enrollmentId) {

        return ResponseEntity.ok(
                safetyService.getEventsByEnrollment(enrollmentId)
        );
    }

    /**
     * Get Events by Severity
     * Authenticated users only
     */
    @GetMapping("/adverse-events/severity/{severity}")
    public ResponseEntity<List<AdverseEvent>> getBySeverity(
            @PathVariable Severity severity) {

        return ResponseEntity.ok(
                safetyService.getEventsBySeverity(severity)
        );
    }

    /**
     * Get Hospitalization Required Events
     * Authenticated users only
     */
    @GetMapping("/adverse-events/hospitalized")
    public ResponseEntity<List<AdverseEvent>> getHospitalizationCases() {

        return ResponseEntity.ok(
                safetyService.getHospitalizationCases()
        );
    }

    /**
     * Delete Event
     */
    @PreAuthorize("hasRole('CLINICAL_INVESTIGATOR')")
    @DeleteMapping("/adverse-events/{id}")
    public ResponseEntity<Void> deleteEvent(
            @PathVariable Long id) {

        safetyService.deleteEvent(id);

        return ResponseEntity.noContent().build();
    }
}