package com.example.demo.service;

import com.example.demo.dto.ObservationDto;
import com.example.demo.entity.ClinicalObservation;
import com.example.demo.entity.SystemUser;
import com.example.demo.entity.TrialEnrollment;
import com.example.demo.entity.ClinicalObservation.AuditStatus;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.ClinicalObservationRepository;
import com.example.demo.repository.SystemUserRepository;
import com.example.demo.repository.TrialEnrollmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ObservationService {

    private final ClinicalObservationRepository observationRepository;
    private final TrialEnrollmentRepository enrollmentRepository;
    private final SystemUserRepository userRepository;

    public ObservationService(
            ClinicalObservationRepository observationRepository,
            TrialEnrollmentRepository enrollmentRepository,
            SystemUserRepository userRepository) {

        this.observationRepository = observationRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.userRepository = userRepository;
    }

    /**
     * Create Observation
     */
    public ClinicalObservation createObservation(ObservationDto dto) {

        TrialEnrollment enrollment = enrollmentRepository.findById(dto.getEnrollmentId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Enrollment not found"));

        SystemUser investigator = userRepository.findById(dto.getInvestigatorId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Investigator not found"));

        ClinicalObservation observation = new ClinicalObservation();

        observation.setEnrollment(enrollment);
        observation.setInvestigator(investigator);
        observation.setMetricType(dto.getMetricType());
        observation.setMetricValue(dto.getMetricValue());
        observation.setRecordedAt(dto.getRecordedAt());
        observation.setAuditStatus(AuditStatus.PENDING);

        return observationRepository.save(observation);
    }

    /**
     * Verify Observation
     */
    public ClinicalObservation verifyObservation(Long observationId) {

        ClinicalObservation observation = getObservationById(observationId);

        observation.setAuditStatus(AuditStatus.VERIFIED);

        return observationRepository.save(observation);
    }

    /**
     * Flag Observation
     */
    public ClinicalObservation flagObservation(Long observationId) {

        ClinicalObservation observation = getObservationById(observationId);

        observation.setAuditStatus(AuditStatus.FLAGGED);

        return observationRepository.save(observation);
    }

    /**
     * Get Observation By Id
     */
    public ClinicalObservation getObservationById(Long observationId) {

        return observationRepository.findById(observationId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Observation not found"));
    }

    /**
     * Get Observations By Enrollment
     */
    public List<ClinicalObservation> getObservationsByEnrollment(Long enrollmentId) {

        TrialEnrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Enrollment not found"));

        return observationRepository.findByEnrollment(enrollment);
    }

    /**
     * Get Observations By Status
     */
    public List<ClinicalObservation> getObservationsByStatus(AuditStatus status) {

        return observationRepository.findByAuditStatus(status);
    }

    /**
     * Get All Observations
     */
    public List<ClinicalObservation> getAllObservations() {
        return observationRepository.findAll();
    }

    /**
     * Update Observation
     */
    public ClinicalObservation updateObservation(Long observationId, ObservationDto dto) {
        ClinicalObservation observation = getObservationById(observationId);

        if (dto.getEnrollmentId() != null) {
            TrialEnrollment enrollment = enrollmentRepository.findById(dto.getEnrollmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found"));
            observation.setEnrollment(enrollment);
        }

        if (dto.getInvestigatorId() != null) {
            SystemUser investigator = userRepository.findById(dto.getInvestigatorId())
                    .orElseThrow(() -> new ResourceNotFoundException("Investigator not found"));
            observation.setInvestigator(investigator);
        }

        if (dto.getMetricType() != null) {
            observation.setMetricType(dto.getMetricType());
        }

        if (dto.getMetricValue() != null) {
            observation.setMetricValue(dto.getMetricValue());
        }

        if (dto.getRecordedAt() != null) {
            observation.setRecordedAt(dto.getRecordedAt());
        }

        return observationRepository.save(observation);
    }

    /**
     * Delete Observation
     */
    public void deleteObservation(Long observationId) {

        ClinicalObservation observation = getObservationById(observationId);

        observationRepository.delete(observation);
    }

}