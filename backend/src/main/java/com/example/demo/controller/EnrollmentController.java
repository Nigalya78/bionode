package com.example.demo.controller;

import com.example.demo.dto.EnrollmentRequestDto;
import com.example.demo.entity.TrialEnrollment;
import com.example.demo.entity.TrialEnrollment.EnrollmentStatus;
import com.example.demo.service.EnrollmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/enrollments")
@CrossOrigin(origins = "*")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    public EnrollmentController(EnrollmentService enrollmentService) {
        this.enrollmentService = enrollmentService;
    }

    /**
     * Create Enrollment
     */
    @PreAuthorize("hasRole('TRIAL_PARTICIPANT')")
    @PostMapping
    public ResponseEntity<TrialEnrollment> enroll(
            @Valid @RequestBody EnrollmentRequestDto request) {

        TrialEnrollment enrollment =
                enrollmentService.enrollParticipant(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(enrollment);
    }

    /**
     * Get All Enrollments
     */
    @PreAuthorize("hasAnyRole('CLINICAL_INVESTIGATOR','COMPLIANCE_AUDITOR','TRIAL_PARTICIPANT')")
    @GetMapping
    public ResponseEntity<List<TrialEnrollment>> getAllEnrollments() {

        return ResponseEntity.ok(
                enrollmentService.getAllEnrollments()
        );
    }

    /**
     * Get Enrollment By Id
     */
    @PreAuthorize("hasAnyRole('CLINICAL_INVESTIGATOR','COMPLIANCE_AUDITOR','TRIAL_PARTICIPANT')")
    @GetMapping("/{id}")
    public ResponseEntity<TrialEnrollment> getEnrollmentById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                enrollmentService.getEnrollmentById(id)
        );
    }

    /**
     * Delete Enrollment
     */
    @PreAuthorize("hasAnyRole('TRIAL_PARTICIPANT','CLINICAL_INVESTIGATOR')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEnrollment(
            @PathVariable Long id) {

        enrollmentService.deleteEnrollment(id);

        return ResponseEntity.ok().build();
    }

    /**
     * Consent Enrollment
     */
    @PreAuthorize("hasAnyRole('CLINICAL_INVESTIGATOR','COMPLIANCE_AUDITOR')")
    @PutMapping("/{id}/consent")
    public ResponseEntity<TrialEnrollment> consentEnrollment(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                enrollmentService.consentEnrollment(id)
        );
    }

    /**
     * Decline Enrollment
     */
    @PreAuthorize("hasAnyRole('CLINICAL_INVESTIGATOR','COMPLIANCE_AUDITOR')")
    @PutMapping("/{id}/decline")
    public ResponseEntity<TrialEnrollment> declineEnrollment(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                enrollmentService.declineEnrollment(id)
        );
    }

    /**
     * Withdraw Enrollment
     */
    @PreAuthorize("hasAnyRole('CLINICAL_INVESTIGATOR','COMPLIANCE_AUDITOR')")
    @PutMapping("/{id}/withdraw")
    public ResponseEntity<TrialEnrollment> withdrawEnrollment(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                enrollmentService.withdrawEnrollment(id)
        );
    }

    /**
     * Get Participant Enrollments
     */
    @PreAuthorize("hasAnyRole('CLINICAL_INVESTIGATOR','COMPLIANCE_AUDITOR')")
    @GetMapping("/participant/{participantId}")
    public ResponseEntity<List<TrialEnrollment>> getParticipantEnrollments(
            @PathVariable Long participantId) {

        return ResponseEntity.ok(
                enrollmentService.getEnrollmentsByParticipant(participantId)
        );
    }

    /**
     * Get Trial Enrollments
     */
    @PreAuthorize("hasAnyRole('CLINICAL_INVESTIGATOR','COMPLIANCE_AUDITOR')")
    @GetMapping("/trial/{trialId}")
    public ResponseEntity<List<TrialEnrollment>> getTrialEnrollments(
            @PathVariable Long trialId) {

        return ResponseEntity.ok(
                enrollmentService.getEnrollmentsByTrial(trialId)
        );
    }

    /**
     * Get Enrollments By Status
     */
    @PreAuthorize("hasAnyRole('CLINICAL_INVESTIGATOR','COMPLIANCE_AUDITOR')")
    @GetMapping("/status/{status}")
    public ResponseEntity<List<TrialEnrollment>> getEnrollmentsByStatus(
            @PathVariable EnrollmentStatus status) {

        return ResponseEntity.ok(
                enrollmentService.getEnrollmentsByStatus(status)
        );
    }
}