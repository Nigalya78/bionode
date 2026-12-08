package com.example.demo.service;

import com.example.demo.dto.TrialCreationDto;
import com.example.demo.entity.ClinicalTrial;
import com.example.demo.entity.SystemUser;
import com.example.demo.entity.ClinicalTrial.TrialStatus;
import com.example.demo.entity.ClinicalTrial.Phase;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.ClinicalTrialRepository;
import com.example.demo.repository.SystemUserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class TrialManagementService {

    private final ClinicalTrialRepository trialRepository;
    private final SystemUserRepository userRepository;

    public TrialManagementService(ClinicalTrialRepository trialRepository,
                                  SystemUserRepository userRepository) {
        this.trialRepository = trialRepository;
        this.userRepository = userRepository;
    }

    /**
     * Create Trial
     */
    public ClinicalTrial createTrial(TrialCreationDto dto) {

        SystemUser investigator = userRepository.findById(dto.getInvestigatorId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Investigator not found"));

        // if (investigator.getRole() != Role.CLINICAL_INVESTIGATOR) {
        //     throw new BusinessValidationException(
        //             "User is not a Clinical Investigator");
        // }

        ClinicalTrial trial = new ClinicalTrial();

        trial.setTitle(dto.getTitle());
        trial.setPhase(dto.getPhase());
        trial.setStatus(TrialStatus.PLANNING);
        trial.setMaxParticipants(dto.getMaxParticipants());
        trial.setCurrentParticipants(0);
        trial.setInvestigator(investigator);

        return trialRepository.save(trial);
    }
    public ClinicalTrial createTrial(TrialCreationDto dto, Long investigatorId) {
        dto.setInvestigatorId(investigatorId);
        return createTrial(dto);
    }
    /**
     * Get Trial By Id
     */
    public ClinicalTrial getTrialById(Long id) {

        return trialRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Trial not found"));
    }

    /**
     * Get All Trials
     */
    public List<ClinicalTrial> getAllTrials() {
        return trialRepository.findAll();
    }

    /**
     * Update Trial
     */
    public ClinicalTrial updateTrial(Long id,
                                     TrialCreationDto dto) {

        ClinicalTrial trial = getTrialById(id);

        trial.setTitle(dto.getTitle());
        trial.setPhase(dto.getPhase());
        trial.setMaxParticipants(dto.getMaxParticipants());

        return trialRepository.save(trial);
    }

    /**
     * Delete Trial
     */
    public void deleteTrial(Long id) {

        ClinicalTrial trial = getTrialById(id);

        trialRepository.delete(trial);
    }

    /**
     * Update Trial Status
     */
    public ClinicalTrial updateTrialStatus(Long id,
                                           TrialStatus status) {

        ClinicalTrial trial = getTrialById(id);

        trial.setStatus(status);

        return trialRepository.save(trial);
    }

    /**
     * Get Trials By Status
     */
    public List<ClinicalTrial> getTrialsByStatus(TrialStatus status) {

        return trialRepository.findByStatus(status);
    }

    /**
     * Get Trials By Phase
     */
    public List<ClinicalTrial> getTrialsByPhase(Phase phase) {

        return trialRepository.findByPhase(phase);
    }

    /**
     * Trial Demographics
     */
    public Map<String, Object> getTrialDemographics(Long trialId) {

        ClinicalTrial trial = getTrialById(trialId);

        Map<String, Object> demographics = new HashMap<>();

        demographics.put("trialId", trial.getId());
        demographics.put("title", trial.getTitle());
        demographics.put("phase", trial.getPhase());
        demographics.put("status", trial.getStatus());
        demographics.put("maxParticipants",
                trial.getMaxParticipants());
        demographics.put("currentParticipants",
                trial.getCurrentParticipants());

        return demographics;
    }
}