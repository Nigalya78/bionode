package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
   name = "system_users"
)
public class SystemUser {
   @Id
   @GeneratedValue(
      strategy = GenerationType.IDENTITY
   )
   private Long id;
   @Column(
      nullable = false,
      unique = true
   )
   private String email;
   @Column(
      nullable = false
   )
   private String name;
   @Column(
      nullable = false
   )
   private String passwordHash;
   @Enumerated(EnumType.STRING)
   @Column(
      nullable = false
   )
   private Role role;
   @OneToMany(
      mappedBy = "investigator",
      fetch = FetchType.LAZY
   )
   @JsonIgnore
   private List<ClinicalTrial> trialsInvestigated = new ArrayList();
   @OneToMany(
      mappedBy = "participant",
      fetch = FetchType.LAZY
   )
   @JsonIgnore
   private List<TrialEnrollment> participations = new ArrayList();

   public SystemUser() {
   }

   public SystemUser(Long id, String email, String name, String passwordHash, Role role) {
      this.id = id;
      this.email = email;
      this.name = name;
      this.passwordHash = passwordHash;
      this.role = role;
   }

   public Long getId() {
      return this.id;
   }

   public void setId(Long id) {
      this.id = id;
   }

   public String getEmail() {
      return this.email;
   }

   public void setEmail(String email) {
      this.email = email;
   }

   public String getName() {
      return this.name;
   }

   public void setName(String name) {
      this.name = name;
   }

   public String getPasswordHash() {
      return this.passwordHash;
   }

   public void setPasswordHash(String passwordHash) {
      this.passwordHash = passwordHash;
   }

   public Role getRole() {
      return this.role;
   }

   public void setRole(Role role) {
      this.role = role;
   }

   public List<ClinicalTrial> getTrialsInvestigated() {
      return this.trialsInvestigated;
   }

   public void setTrialsInvestigated(List<ClinicalTrial> trialsInvestigated) {
      this.trialsInvestigated = trialsInvestigated;
   }

   public List<TrialEnrollment> getParticipations() {
      return this.participations;
   }

   public void setParticipations(List<TrialEnrollment> participations) {
      this.participations = participations;
   }

   public static enum Role {
      CLINICAL_INVESTIGATOR,
      TRIAL_PARTICIPANT,
      COMPLIANCE_AUDITOR;

      private Role() {
      }
   }
}
