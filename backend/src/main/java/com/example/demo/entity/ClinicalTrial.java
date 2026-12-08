package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.example.demo.entity.ClinicalTrial.Phase;
import com.example.demo.entity.ClinicalTrial.TrialStatus;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.CascadeType;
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
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.util.ArrayList;
import java.util.List;


@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Entity
@Table(name = "clinical_trials")
public class ClinicalTrial {
   @Id
   @GeneratedValue(
      strategy = GenerationType.IDENTITY
   )
   private Long id;
   @ManyToOne(fetch = FetchType.LAZY)
   @JoinColumn(name = "investigator_id", nullable = false)
   @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
   private SystemUser investigator;
   @Column(
      nullable = false
   )
   private String title;
   @Enumerated(EnumType.STRING)
   @Column(
      nullable = false
   )
   private Phase phase;
   @Enumerated(EnumType.STRING)
   @Column(
      nullable = false
   )
   private TrialStatus status;
   @Column(
      nullable = false
   )
   private Integer maxParticipants;
   @Column(
      nullable = false
   )
   private Integer currentParticipants = 0;
   @Version
   private Long version;
   @OneToMany(
      mappedBy = "trial",
      cascade = {CascadeType.ALL},
      orphanRemoval = true
   )
   @JsonIgnore
   private List<TrialEnrollment> enrollments = new ArrayList();

   public ClinicalTrial() {
   }

   public ClinicalTrial(Long id, SystemUser investigator, String title, Phase phase, TrialStatus status, Integer maxParticipants, Integer currentParticipants, Long version) {
      this.id = id;
      this.investigator = investigator;
      this.title = title;
      this.phase = phase;
      this.status = status;
      this.maxParticipants = maxParticipants;
      this.currentParticipants = currentParticipants;
      this.version = version;
   }

   public ClinicalTrial(Long id, SystemUser investigator, String title, Phase phase, TrialStatus status, Integer maxParticipants, Integer currentParticipants) {
      this.id = id;
      this.investigator = investigator;
      this.title = title;
      this.phase = phase;
      this.status = status;
      this.maxParticipants = maxParticipants;
      this.currentParticipants = currentParticipants;
   }

   public Long getId() {
      return this.id;
   }

   public void setId(Long id) {
      this.id = id;
   }

   public SystemUser getInvestigator() {
      return this.investigator;
   }

   public void setInvestigator(SystemUser investigator) {
      this.investigator = investigator;
   }

   public String getTitle() {
      return this.title;
   }

   public void setTitle(String title) {
      this.title = title;
   }

   public Phase getPhase() {
      return this.phase;
   }

   public void setPhase(Phase phase) {
      this.phase = phase;
   }

   public TrialStatus getStatus() {
      return this.status;
   }

   public void setStatus(TrialStatus status) {
      this.status = status;
   }

   public Integer getMaxParticipants() {
      return this.maxParticipants;
   }

   public void setMaxParticipants(Integer maxParticipants) {
      this.maxParticipants = maxParticipants;
   }

   public Integer getCurrentParticipants() {
      return this.currentParticipants;
   }

   public void setCurrentParticipants(Integer currentParticipants) {
      this.currentParticipants = currentParticipants;
   }

   public Long getVersion() {
      return this.version;
   }

   public void setVersion(Long version) {
      this.version = version;
   }

   public List<TrialEnrollment> getEnrollments() {
      return this.enrollments;
   }

   public void setEnrollments(List<TrialEnrollment> enrollments) {
      this.enrollments = enrollments;
   }

   public static enum Phase {
      PHASE_1,
      PHASE_2,
      PHASE_3;

      private Phase() {
      }
   }

   public static enum TrialStatus {
      PLANNING,
      ENROLLING,
      ACTIVE,
      SUSPENDED,
      COMPLETED;

      private TrialStatus() {
      }
   }
}
