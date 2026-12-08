package com.example.demo.dto;

import com.example.demo.entity.AdverseEvent.Severity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class AdverseEventDto {

    @NotNull
    private Long enrollmentId;

    @NotNull
    private Severity severity;

    @NotBlank
    private String description;

    @NotNull
    private Boolean requiresHospitalization;

    public AdverseEventDto() {}

    public Long getEnrollmentId() {
        return enrollmentId;
    }

    public void setEnrollmentId(Long enrollmentId) {
        this.enrollmentId = enrollmentId;
    }

    public Severity getSeverity() {
        return severity;
    }

    public void setSeverity(Severity severity) {
        this.severity = severity;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Boolean getRequiresHospitalization() {
        return requiresHospitalization;
    }

    public void setRequiresHospitalization(Boolean requiresHospitalization) {
        this.requiresHospitalization = requiresHospitalization;
    }
}