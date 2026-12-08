package com.example.demo.service;

import com.example.demo.dto.EnrollmentRequestDto;
import com.example.demo.entity.ClinicalTrial;
import com.example.demo.entity.SystemUser;
import com.example.demo.entity.TrialEnrollment;
import com.example.demo.entity.TrialEnrollment.EnrollmentStatus;
import com.example.demo.entity.SystemUser.Role;
import com.example.demo.entity.ClinicalTrial.TrialStatus;
import com.example.demo.exception.BusinessValidationException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.ClinicalTrialRepository;
import com.example.demo.repository.SystemUserRepository;
import com.example.demo.repository.TrialEnrollmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

import java.time.LocalDateTime;
import java.time.ZoneId;

@Service
@Transactional
public class EnrollmentService {

    private final TrialEnrollmentRepository enrollmentRepository;
    private final ClinicalTrialRepository trialRepository;
    private final SystemUserRepository userRepository;

    public EnrollmentService(
            TrialEnrollmentRepository enrollmentRepository,
            ClinicalTrialRepository trialRepository,
            SystemUserRepository userRepository) {

        this.enrollmentRepository = enrollmentRepository;
        this.trialRepository = trialRepository;
        this.userRepository = userRepository;
    }

    /**
     * Enroll Participant
     */
    public TrialEnrollment enrollParticipant(
            EnrollmentRequestDto dto) {

        ClinicalTrial trial = trialRepository.findById(dto.getTrialId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Trial not found"));

        SystemUser participant = userRepository.findById(dto.getParticipantId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Participant not found"));

        if (participant.getRole() != Role.TRIAL_PARTICIPANT) {
            throw new BusinessValidationException(
                    "User is not a Trial Participant");
        }

        if (trial.getStatus() != TrialStatus.ENROLLING) {
            throw new BusinessValidationException(
                    "Trial is not accepting enrollments");
        }

        if (trial.getCurrentParticipants() >= trial.getMaxParticipants()) {
            throw new BusinessValidationException(
                    "Trial has reached maximum capacity");
        }

        enrollmentRepository.findByTrialAndParticipant(trial, participant)
                .ifPresent(e -> {
                    throw new BusinessValidationException(
                            "Participant already enrolled");
                });

        TrialEnrollment enrollment = new TrialEnrollment();

        enrollment.setTrial(trial);
        enrollment.setParticipant(participant);
        enrollment.setStatus(EnrollmentStatus.PENDING);
        enrollment.setEnrollmentDate(
                java.util.Date.from(
                        LocalDateTime.now()
                                .atZone(ZoneId.systemDefault())
                                .toInstant()
                )
        );

        return enrollmentRepository.save(enrollment);
    }

    /**
     * Consent Enrollment
     */
    public TrialEnrollment consentEnrollment(Long enrollmentId) {

        TrialEnrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Enrollment not found"));

        enrollment.setStatus(EnrollmentStatus.ENROLL);

        ClinicalTrial trial = enrollment.getTrial();

        trial.setCurrentParticipants(
                trial.getCurrentParticipants() + 1
        );

        trialRepository.save(trial);

        return enrollmentRepository.save(enrollment);
    }

    /**
     * Decline Enrollment
     */
    public TrialEnrollment declineEnrollment(Long enrollmentId) {

        TrialEnrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Enrollment not found"));

        enrollment.setStatus(EnrollmentStatus.DECLINED);

        return enrollmentRepository.save(enrollment);
    }
        /**
     * Withdraw Enrollment
     */
    public TrialEnrollment withdrawEnrollment(Long enrollmentId) {

        TrialEnrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Enrollment not found"));

        if (enrollment.getStatus() == EnrollmentStatus.ENROLL) {

            ClinicalTrial trial = enrollment.getTrial();

            if (trial.getCurrentParticipants() > 0) {
                trial.setCurrentParticipants(
                        trial.getCurrentParticipants() - 1
                );

                trialRepository.save(trial);
            }
        }

        enrollment.setStatus(EnrollmentStatus.WITHDRAWN);

        return enrollmentRepository.save(enrollment);
    }

    /**
     * Get Enrollments By Participant
     */
    public List<TrialEnrollment> getEnrollmentsByParticipant(
            Long participantId) {

        SystemUser participant = userRepository.findById(participantId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Participant not found"));

        return enrollmentRepository.findByParticipant(participant);
    }

    /**
     * Get Enrollments By Trial
     */
    public List<TrialEnrollment> getEnrollmentsByTrial(
            Long trialId) {

        ClinicalTrial trial = trialRepository.findById(trialId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Trial not found"));

        return enrollmentRepository.findByTrial(trial);
    }

    /**
     * Get Enrollments By Status
     */
    public List<TrialEnrollment> getEnrollmentsByStatus(
            EnrollmentStatus status) {

        return enrollmentRepository.findByStatus(status);
    }

    /**
     * Get Enrollment By Id
     */
    public TrialEnrollment getEnrollmentById(Long enrollmentId) {

        return enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Enrollment not found"));
    }

    /**
     * Get All Enrollments
     */
    public List<TrialEnrollment> getAllEnrollments() {

        return enrollmentRepository.findAll();
    }

    /**
     * Delete Enrollment
     */
    public void deleteEnrollment(Long enrollmentId) {

        TrialEnrollment enrollment = getEnrollmentById(enrollmentId);

        enrollmentRepository.delete(enrollment);
    }
}
