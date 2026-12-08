package com.example.demo.controller;

import com.example.demo.dto.ObservationDto;
import com.example.demo.entity.ClinicalObservation;
import com.example.demo.entity.ClinicalObservation.AuditStatus;
import com.example.demo.service.ObservationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/observations")
@CrossOrigin(origins = "*")
public class ObservationController {

    private final ObservationService observationService;

    public ObservationController(ObservationService observationService) {
        this.observationService = observationService;
    }

    /**
     * Create Observation
     */
    @PostMapping
    public ResponseEntity<ClinicalObservation> createObservation(
            @Valid @RequestBody ObservationDto request) {

        ClinicalObservation observation =
                observationService.createObservation(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(observation);
    }

    /**
     * Get All Observations
     */
    @GetMapping
    public ResponseEntity<List<ClinicalObservation>> getAllObservations() {
        return ResponseEntity.ok(
                observationService.getAllObservations()
        );
    }

    /**
     * Update Observation
     */
    @PutMapping("/{id}")
    public ResponseEntity<ClinicalObservation> updateObservation(
            @PathVariable Long id,
            @Valid @RequestBody ObservationDto request) {

        return ResponseEntity.ok(
                observationService.updateObservation(id, request)
        );
    }

    /**
     * Verify Observation
     */
    @PutMapping("/{id}/verify")
    public ResponseEntity<ClinicalObservation> verifyObservation(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                observationService.verifyObservation(id)
        );
    }

    /**
     * Flag Observation
     */
    @PutMapping("/{id}/flag")
    public ResponseEntity<ClinicalObservation> flagObservation(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                observationService.flagObservation(id)
        );
    }

    /**
     * Get Observation by Id
     */
    @GetMapping("/{id}")
    public ResponseEntity<ClinicalObservation> getObservation(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                observationService.getObservationById(id)
        );
    }

    /**
     * Get Observations by Enrollment
     */
    @GetMapping("/enrollment/{enrollmentId}")
    public ResponseEntity<List<ClinicalObservation>> getByEnrollment(
            @PathVariable Long enrollmentId) {

        return ResponseEntity.ok(
                observationService.getObservationsByEnrollment(enrollmentId)
        );
    }

    /**
     * Get Observations by Audit Status
     */
    @GetMapping("/status/{status}")
    public ResponseEntity<List<ClinicalObservation>> getByStatus(
            @PathVariable AuditStatus status) {

        return ResponseEntity.ok(
                observationService.getObservationsByStatus(status)
        );
    }

    /**
     * Delete Observation
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteObservation(
            @PathVariable Long id) {

        observationService.deleteObservation(id);

        return ResponseEntity.ok().build();
    }
}