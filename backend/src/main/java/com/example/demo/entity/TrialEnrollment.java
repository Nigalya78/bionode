package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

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
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.persistence.UniqueConstraint;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Entity
@Table(
   name = "trial_enrollments",
   uniqueConstraints = {@UniqueConstraint(
   columnNames = {"trial_id", "participant_id"}
)}
)
public class TrialEnrollment {
   @Id
   @GeneratedValue(
      strategy = GenerationType.IDENTITY
   )
   private Long id;
   @ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "trial_id")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
private ClinicalTrial trial;

@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "participant_id")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
private SystemUser participant;
   @Enumerated(EnumType.STRING)
   @Column(
      nullable = false
   )
   private EnrollmentStatus status;
   @Temporal(TemporalType.TIMESTAMP)
   @Column(
      nullable = false
   )
   private Date enrollmentDate;
   @OneToMany(
      mappedBy = "enrollment",
      cascade = {CascadeType.ALL},
      orphanRemoval = true
   )
   @JsonIgnore
   private List<ClinicalObservation> observations = new ArrayList();
   @OneToMany(
      mappedBy = "enrollment",
      cascade = {CascadeType.ALL},
      orphanRemoval = true
   )
   @JsonIgnore
   private List<AdverseEvent> adverseEvents = new ArrayList();

   public TrialEnrollment() {
   }

   public TrialEnrollment(Long id, ClinicalTrial trial, SystemUser participant, EnrollmentStatus status, Date enrollmentDate) {
      this.id = id;
      this.trial = trial;
      this.participant = participant;
      this.status = status;
      this.enrollmentDate = enrollmentDate;
   }

   public TrialEnrollment(ClinicalTrial trial, SystemUser participant, EnrollmentStatus status, Date enrollmentDate) {
      this.trial = trial;
      this.participant = participant;
      this.status = status;
      this.enrollmentDate = enrollmentDate;
   }

   public Long getId() {
      return this.id;
   }

   public void setId(Long id) {
      this.id = id;
   }

   public ClinicalTrial getTrial() {
      return this.trial;
   }

   public void setTrial(ClinicalTrial trial) {
      this.trial = trial;
   }

   public SystemUser getParticipant() {
      return this.participant;
   }

   public void setParticipant(SystemUser participant) {
      this.participant = participant;
   }

   public EnrollmentStatus getStatus() {
      return this.status;
   }

   public void setStatus(EnrollmentStatus status) {
      this.status = status;
   }

   public Date getEnrollmentDate() {
      return this.enrollmentDate;
   }

   public void setEnrollmentDate(Date enrollmentDate) {
      this.enrollmentDate = enrollmentDate;
   }

   public List<ClinicalObservation> getObservations() {
      return this.observations;
   }

   public void setObservations(List<ClinicalObservation> observations) {
      this.observations = observations;
   }

   public List<AdverseEvent> getAdverseEvents() {
      return this.adverseEvents;
   }

   public void setAdverseEvents(List<AdverseEvent> adverseEvents) {
      this.adverseEvents = adverseEvents;
   }

   public static enum EnrollmentStatus {
      PENDING,
      ENROLL,
      DECLINED,
      WITHDRAWN;

      private EnrollmentStatus() {
      }
   }
}
