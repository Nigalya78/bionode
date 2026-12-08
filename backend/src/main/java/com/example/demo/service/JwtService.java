package com.example.demo.service;

import com.example.demo.entity.SystemUser;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import java.security.Key;
import java.util.Collections;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
   private static String SECRET_KEY = "ClinicalTrialManagementSystemSecretKey123456789012345678901234567890";
   private static final long JWT_EXPIRATION = 86400000L;
   

   public JwtService() {
   }

   public String generateToken(UserDetails userDetails) {
    return createToken(new HashMap<>(), userDetails.getUsername());
}

   public String generateToken(String username,
                            SystemUser.Role role,
                            Long userId) {

    Map<String, Object> claims = new HashMap<>();
    claims.put("role", role.name());
    claims.put("userId", userId);

    return createToken(claims, username);
}
   

   private String createToken(Map<String, Object> claims, String subject) {
      return Jwts.builder().setClaims(claims).setSubject(subject).setIssuedAt(new Date()).setExpiration(new Date(System.currentTimeMillis() + 86400000L)).signWith(this.getSigningKey(), SignatureAlgorithm.HS256).compact();
   }

   public String extractUsername(String token) {
      return (String)this.extractClaim(token, Claims::getSubject);
   }

   public Date extractExpiration(String token) {
      return (Date)this.extractClaim(token, Claims::getExpiration);
   }

   public String extractRole(String token) {
      return (String)this.extractAllClaims(token).get("role", String.class);
   }

   public Long extractUserId(String token) {
      return (Long)this.extractAllClaims(token).get("userId", Long.class);
   }

   public <T> T extractClaim(String token, Function<Claims, T> resolver) {
      return (T)resolver.apply(this.extractAllClaims(token));
   }

   public boolean isTokenValid(String token) {
      try {
         return !this.isTokenExpired(token);
      } catch (Exception var3) {
         return false;
      }
   }

   public boolean isTokenValid(String token, UserDetails userDetails) {
      try {
         String username = this.extractUsername(token);
         return username.equals(userDetails.getUsername()) && !this.isTokenExpired(token);
      } catch (Exception var4) {
         return false;
      }
   }


   private boolean isTokenExpired(String token) {
      return this.extractExpiration(token).before(new Date());
   }

   private Claims extractAllClaims(String token) {
      return (Claims)Jwts.parserBuilder().setSigningKey(this.getSigningKey()).build().parseClaimsJws(token).getBody();
   }

   private Key getSigningKey() {
      return Keys.hmacShaKeyFor(SECRET_KEY.getBytes());
   }
}
