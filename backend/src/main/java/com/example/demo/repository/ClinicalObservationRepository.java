package com.example.demo.repository;

import com.example.demo.entity.ClinicalObservation;
import com.example.demo.entity.ClinicalObservation.AuditStatus;
import com.example.demo.entity.TrialEnrollment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ClinicalObservationRepository
        extends JpaRepository<ClinicalObservation, Long> {

    List<ClinicalObservation> findByEnrollment(
            TrialEnrollment enrollment
    );

    List<ClinicalObservation> findByAuditStatus(
            AuditStatus auditStatus
    );
}