package com.example.demo.config;

import com.example.demo.service.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
   private final JwtService jwtService;

   public JwtAuthenticationFilter(JwtService jwtService) {
      this.jwtService = jwtService;
   }
@Override
protected void doFilterInternal(HttpServletRequest request,
                                HttpServletResponse response,
                                FilterChain filterChain)
        throws ServletException, IOException {

    System.out.println("=== JWT FILTER EXECUTED ===");

    String authHeader = request.getHeader("Authorization");
    System.out.println("Authorization: " + authHeader);

    if (authHeader != null && authHeader.startsWith("Bearer ")) {

        String jwt = authHeader.substring(7);

            if (!jwtService.isTokenValid(jwt)) {
        filterChain.doFilter(request, response);
        return;
    }


        String username = jwtService.extractUsername(jwt);
        String role = jwtService.extractRole(jwt);

        System.out.println("Username = " + username);
        System.out.println("Role = " + role);

        if (!role.startsWith("ROLE_")) {
            role = "ROLE_" + role;
        }

        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(
                        username,
                        null,
                        List.of(new SimpleGrantedAuthority(role)));

        SecurityContextHolder.getContext().setAuthentication(authentication);

        System.out.println("Authorities = " +
                SecurityContextHolder.getContext()
                        .getAuthentication()
                        .getAuthorities());
    }

    filterChain.doFilter(request, response);
}
}
