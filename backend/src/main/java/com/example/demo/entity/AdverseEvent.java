// Source code is decompiled from a .class file using FernFlower decompiler (from Intellij IDEA).
package com.example.demo.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDateTime;

@Entity
@Table(
   name = "adverse_events"
)
public class AdverseEvent {
   @Id
   @GeneratedValue(
      strategy = GenerationType.IDENTITY
   )
   private Long id;
   @ManyToOne(
      fetch = FetchType.LAZY
   )
   @JoinColumn(
      name = "enrollment_id",
      nullable = false
   )
   @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
   private TrialEnrollment enrollment;
   @Enumerated(EnumType.STRING)
   @Column(
      nullable = false
   )
   private Severity severity;
   @Column(
      nullable = false,
      length = 1000
   )
   private String description;
   @Column(
      nullable = false
   )
   private Boolean requiresHospitalization;
   @Column(
      nullable = false
   )
   private LocalDateTime reportedAt;

   public AdverseEvent() {
   }

   public AdverseEvent(Long id, TrialEnrollment enrollment, Severity severity, String description, Boolean requiresHospitalization, LocalDateTime reportedAt) {
      this.id = id;
      this.enrollment = enrollment;
      this.severity = severity;
      this.description = description;
      this.requiresHospitalization = requiresHospitalization;
      this.reportedAt = reportedAt;
   }
   public AdverseEvent(
        TrialEnrollment enrollment,
        Severity severity,
        String description,
        Boolean requiresHospitalization,
        LocalDateTime reportedAt) {

    this.enrollment = enrollment;
    this.severity = severity;
    this.description = description;
    this.requiresHospitalization = requiresHospitalization;
    this.reportedAt = reportedAt;
}

   public Long getId() {
      return this.id;
   }

   public void setId(Long id) {
      this.id = id;
   }

   public TrialEnrollment getEnrollment() {
      return this.enrollment;
   }

   public void setEnrollment(TrialEnrollment enrollment) {
      this.enrollment = enrollment;
   }

   public Severity getSeverity() {
      return this.severity;
   }

   public void setSeverity(Severity severity) {
      this.severity = severity;
   }

   public String getDescription() {
      return this.description;
   }

   public void setDescription(String description) {
      this.description = description;
   }

   public Boolean getRequiresHospitalization() {
      return this.requiresHospitalization;
   }

   public void setRequiresHospitalization(Boolean requiresHospitalization) {
      this.requiresHospitalization = requiresHospitalization;
   }

   public LocalDateTime getReportedAt() {
      return this.reportedAt;
   }

   public void setReportedAt(LocalDateTime reportedAt) {
      this.reportedAt = reportedAt;
   }

   public static enum Severity {
      MILD,
      MODERATE,
      SEVERE;

      private Severity() {
      }
   }
}
