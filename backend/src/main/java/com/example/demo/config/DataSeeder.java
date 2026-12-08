package com.example.demo.config;

import com.example.demo.entity.SystemUser;
import com.example.demo.entity.SystemUser.Role;
import com.example.demo.repository.SystemUserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {
   private final SystemUserRepository repository;
   private final PasswordEncoder passwordEncoder;

   public DataSeeder(SystemUserRepository repository, PasswordEncoder passwordEncoder) {
      this.repository = repository;
      this.passwordEncoder = passwordEncoder;
   }

   public void run(String... args) {
      if (this.repository.count() <= 0L) {
         this.repository.save(this.createUser("alice@bionode.com", "Dr. Alice Investigator", "alice123", Role.CLINICAL_INVESTIGATOR));
         this.repository.save(this.createUser("bob@bionode.com", "Bob Participant", "bob123", Role.TRIAL_PARTICIPANT));
         this.repository.save(this.createUser("carol@bionode.com", "Carol Auditor", "carol123", Role.COMPLIANCE_AUDITOR));
      }
   }

   private SystemUser createUser(String email, String name, String password, SystemUser.Role role) {
      SystemUser user = new SystemUser();
      user.setEmail(email);
      user.setName(name);
      user.setPasswordHash(this.passwordEncoder.encode(password));
      user.setRole(role);
      return user;
   }
}
