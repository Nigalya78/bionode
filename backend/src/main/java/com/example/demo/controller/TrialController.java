package com.example.demo.controller;

import com.example.demo.dto.TrialCreationDto;
import com.example.demo.entity.ClinicalTrial;
import com.example.demo.entity.ClinicalTrial.Phase;
import com.example.demo.entity.ClinicalTrial.TrialStatus;
import com.example.demo.service.TrialManagementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/trials")
@CrossOrigin(origins = "*")
public class TrialController {

    private final TrialManagementService trialService;

    public TrialController(TrialManagementService trialService) {
        this.trialService = trialService;
    }

    @PreAuthorize("hasRole('CLINICAL_INVESTIGATOR')")
    @PostMapping
    public ResponseEntity<ClinicalTrial> createTrial(
            @Valid @RequestBody TrialCreationDto request) {

        ClinicalTrial trial = trialService.createTrial(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(trial);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLINICAL_INVESTIGATOR','COMPLIANCE_AUDITOR','TRIAL_PARTICIPANT')")
    public ResponseEntity<ClinicalTrial> getTrial(@PathVariable Long id) {

        return ResponseEntity.ok(trialService.getTrialById(id));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('CLINICAL_INVESTIGATOR','COMPLIANCE_AUDITOR','TRIAL_PARTICIPANT')")
    public ResponseEntity<List<ClinicalTrial>> getAllTrials() {
        System.out.println("===== GET /api/trials HIT =====");
        return ResponseEntity.ok(trialService.getAllTrials());
    }

    @PreAuthorize("hasRole('CLINICAL_INVESTIGATOR')")
    @PutMapping("/{id}")
    public ResponseEntity<ClinicalTrial> updateTrial(
            @PathVariable Long id,
            @Valid @RequestBody TrialCreationDto request) {

        return ResponseEntity.ok(trialService.updateTrial(id, request));
    }

    @PreAuthorize("hasRole('CLINICAL_INVESTIGATOR')")
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteTrial(@PathVariable Long id) {

        trialService.deleteTrial(id);

        return ResponseEntity.ok("ClinicalTrial deleted successfully.");
    }

    @PreAuthorize("hasRole('CLINICAL_INVESTIGATOR')")
    @PatchMapping("/{id}/status")
    public ResponseEntity<ClinicalTrial> updateStatus(
            @PathVariable Long id,
            @RequestParam TrialStatus status) {

        return ResponseEntity.ok(
                trialService.updateTrialStatus(id, status)
        );
    }

    @PreAuthorize("hasAnyRole('CLINICAL_INVESTIGATOR','COMPLIANCE_AUDITOR')")
    @GetMapping("/status/{status}")
    public ResponseEntity<List<ClinicalTrial>> getByStatus(
            @PathVariable TrialStatus status) {

        return ResponseEntity.ok(
                trialService.getTrialsByStatus(status)
        );
    }

    @PreAuthorize("hasAnyRole('CLINICAL_INVESTIGATOR','COMPLIANCE_AUDITOR')")
    @GetMapping("/phase/{phase}")
    public ResponseEntity<List<ClinicalTrial>> getByPhase(
            @PathVariable Phase phase) {

        return ResponseEntity.ok(
                trialService.getTrialsByPhase(phase)
        );
    }

    @PreAuthorize("hasAnyRole('CLINICAL_INVESTIGATOR','COMPLIANCE_AUDITOR')")
    @GetMapping("/{id}/demographics")
    public ResponseEntity<Map<String, Object>> getDemographics(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                trialService.getTrialDemographics(id)
        );
    }
}