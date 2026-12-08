package com.example.demo.service;

import com.example.demo.dto.AdverseEventDto;
import com.example.demo.entity.AdverseEvent;
import com.example.demo.entity.TrialEnrollment;
import com.example.demo.entity.AdverseEvent.Severity;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.AdverseEventRepository;
import com.example.demo.repository.TrialEnrollmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class SafetyService {

    private final AdverseEventRepository adverseEventRepository;
    private final TrialEnrollmentRepository enrollmentRepository;

    public SafetyService(
            AdverseEventRepository adverseEventRepository,
            TrialEnrollmentRepository enrollmentRepository) {

        this.adverseEventRepository = adverseEventRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    /**
     * Report Adverse Event
     */
    public AdverseEvent reportAdverseEvent(AdverseEventDto dto) {

        TrialEnrollment enrollment = enrollmentRepository.findById(dto.getEnrollmentId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Enrollment not found"));

        AdverseEvent event = new AdverseEvent();

        event.setEnrollment(enrollment);
        event.setSeverity(dto.getSeverity());
        event.setDescription(dto.getDescription());
        event.setRequiresHospitalization(dto.getRequiresHospitalization());
        event.setReportedAt(LocalDateTime.now());

        return adverseEventRepository.save(event);
    }

    /**
     * Get Event By Id
     */
    public AdverseEvent getAdverseEvent(Long eventId) {

        return adverseEventRepository.findById(eventId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Adverse Event not found"));
    }

    /**
     * Get Events By Enrollment
     */
    public List<AdverseEvent> getEventsByEnrollment(Long enrollmentId) {

        TrialEnrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Enrollment not found"));

        return adverseEventRepository.findByEnrollment(enrollment);
    }

    /**
     * Get Events By Severity
     */
    public List<AdverseEvent> getEventsBySeverity(Severity severity) {

        return adverseEventRepository.findBySeverity(severity);
    }

    /**
     * Get Hospitalization Cases
     */
    public List<AdverseEvent> getHospitalizationCases() {

        return adverseEventRepository.findByRequiresHospitalization(true);
    }

    /**
     * Get All Events
     */
    public List<AdverseEvent> getAllEvents() {
        return adverseEventRepository.findAll();
    }

    /**
     * Update Event
     */
    public AdverseEvent updateEvent(Long eventId, AdverseEventDto dto) {
        AdverseEvent event = getAdverseEvent(eventId);

        if (dto.getEnrollmentId() != null) {
            TrialEnrollment enrollment = enrollmentRepository.findById(dto.getEnrollmentId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException("Enrollment not found"));
            event.setEnrollment(enrollment);
        }

        if (dto.getSeverity() != null) {
            event.setSeverity(dto.getSeverity());
        }

        if (dto.getDescription() != null) {
            event.setDescription(dto.getDescription());
        }

        if (dto.getRequiresHospitalization() != null) {
            event.setRequiresHospitalization(dto.getRequiresHospitalization());
        }

        return adverseEventRepository.save(event);
    }

    /**
     * Delete Event
     */
    public void deleteEvent(Long eventId) {

        AdverseEvent event = getAdverseEvent(eventId);

        adverseEventRepository.delete(event);
    }

}