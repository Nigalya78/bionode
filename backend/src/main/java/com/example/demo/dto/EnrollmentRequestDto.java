package com.example.demo.dto;

import jakarta.validation.constraints.NotNull;

public class EnrollmentRequestDto {

    @NotNull
    private Long trialId;

    @NotNull
    private Long participantId;

    public EnrollmentRequestDto() {}

    public Long getTrialId() {
        return trialId;
    }

    public void setTrialId(Long trialId) {
        this.trialId = trialId;
    }

    public Long getParticipantId() {
        return participantId;
    }

    public void setParticipantId(Long participantId) {
        this.participantId = participantId;
    }
}