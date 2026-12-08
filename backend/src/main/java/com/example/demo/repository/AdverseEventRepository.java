package com.example.demo.repository;

import com.example.demo.entity.AdverseEvent;
import com.example.demo.entity.TrialEnrollment;
import com.example.demo.entity.AdverseEvent.Severity;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdverseEventRepository
        extends JpaRepository<AdverseEvent, Long> {

    List<AdverseEvent> findByEnrollment(
            TrialEnrollment enrollment
    );

    List<AdverseEvent> findBySeverity(
            Severity severity
    );

    List<AdverseEvent> findByRequiresHospitalization(
            Boolean requiresHospitalization
    );
}