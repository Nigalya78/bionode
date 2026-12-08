package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

import java.time.LocalDateTime;


@Entity
@Table(name = "clinical_observations")
public class ClinicalObservation {
    public enum AuditStatus {
        PENDING,
        VERIFIED,
        FLAGGED
    }
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "enrollment_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private TrialEnrollment enrollment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "investigator_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private SystemUser investigator;

    @Column(nullable = false)
    private String metricType;

    @Column(nullable = false)
    private String metricValue;

    @Column(nullable = false)
    private LocalDateTime recordedAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    
    private AuditStatus auditStatus = AuditStatus.PENDING;

    public ClinicalObservation() {
    }

    public ClinicalObservation(Long id,
                            TrialEnrollment enrollment,
                            SystemUser investigator,
                            String metricType,
                            String metricValue,
                            LocalDateTime recordedAt,
                            AuditStatus auditStatus) {
        this.id = id;
        this.enrollment = enrollment;
        this.investigator = investigator;
        this.metricType = metricType;
        this.metricValue = metricValue;
        this.recordedAt = recordedAt;
        this.auditStatus = auditStatus;
    }

    public ClinicalObservation(
        TrialEnrollment enrollment,
        SystemUser investigator,
        String metricType,
        String metricValue,
        LocalDateTime recordedAt,
        AuditStatus auditStatus) {

    this.enrollment = enrollment;
    this.investigator = investigator;
    this.metricType = metricType;
    this.metricValue = metricValue;
    this.recordedAt = recordedAt;
    this.auditStatus = auditStatus;
}
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public TrialEnrollment getEnrollment() {
        return enrollment;
    }

    public void setEnrollment(TrialEnrollment enrollment) {
        this.enrollment = enrollment;
    }

    public SystemUser getInvestigator() {
        return investigator;
    }

    public void setInvestigator(SystemUser investigator) {
        this.investigator = investigator;
    }

    public String getMetricType() {
        return metricType;
    }

    public void setMetricType(String metricType) {
        this.metricType = metricType;
    }

    public String getMetricValue() {
        return metricValue;
    }

    public void setMetricValue(String metricValue) {
        this.metricValue = metricValue;
    }

    public LocalDateTime getRecordedAt() {
        return recordedAt;
    }

    public void setRecordedAt(LocalDateTime recordedAt) {
        this.recordedAt = recordedAt;
    }

    public AuditStatus getAuditStatus() {
        return auditStatus;
    }

    public void setAuditStatus(AuditStatus auditStatus) {
        this.auditStatus = auditStatus;
    }
}