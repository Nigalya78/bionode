package com.example.demo.repository;

import com.example.demo.entity.ClinicalTrial;
import com.example.demo.entity.SystemUser;
import com.example.demo.entity.TrialEnrollment;
import com.example.demo.entity.TrialEnrollment.EnrollmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TrialEnrollmentRepository extends JpaRepository<TrialEnrollment, Long> {

    List<TrialEnrollment> findByParticipant(SystemUser participant);

    List<TrialEnrollment> findByTrial(ClinicalTrial trial);

    Optional<TrialEnrollment> findByTrialAndParticipant(
            ClinicalTrial trial,
            SystemUser participant
    );

    List<TrialEnrollment> findByStatus(EnrollmentStatus status);
}