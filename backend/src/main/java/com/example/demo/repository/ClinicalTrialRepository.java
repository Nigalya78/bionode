package com.example.demo.repository;

import com.example.demo.entity.ClinicalTrial;
import com.example.demo.entity.ClinicalTrial.Phase;
import com.example.demo.entity.ClinicalTrial.TrialStatus;
import com.example.demo.entity.SystemUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ClinicalTrialRepository extends JpaRepository<ClinicalTrial, Long> {

    List<ClinicalTrial> findByStatus(TrialStatus status);

    List<ClinicalTrial> findByPhase(Phase phase);

    List<ClinicalTrial> findByInvestigator(SystemUser investigator);

    List<ClinicalTrial> findByStatusAndPhase(TrialStatus status, Phase phase);

    @Query("""
    SELECT t FROM ClinicalTrial t
    WHERE t.currentParticipants < t.maxParticipants
    """)
    List<ClinicalTrial> findTrialsWithOpenCapacity();

    @Query("""
    SELECT t FROM ClinicalTrial t
    WHERE t.status = :status
    """)
    List<ClinicalTrial> getTrialsByStatus(TrialStatus status);
}