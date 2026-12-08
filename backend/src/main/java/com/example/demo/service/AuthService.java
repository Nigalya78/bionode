package com.example.demo.service;

import com.example.demo.dto.AuthRequestDto;
import com.example.demo.dto.RegisterDto;
import com.example.demo.entity.SystemUser;
import com.example.demo.exception.BusinessValidationException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.SystemUserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AuthService {

    private final SystemUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(SystemUserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    /**
     * Register a new user
     */
    public void register(RegisterDto dto) {

        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new BusinessValidationException(
                    "Email already exists."
            );
        }

        SystemUser user = new SystemUser();

        user.setName(dto.getName());
        user.setEmail(dto.getEmail());
        user.setPasswordHash(
                passwordEncoder.encode(dto.getPassword())
        );
        user.setRole(dto.getRole());

        userRepository.save(user);
    }

    /**
     * Authenticate user and generate JWT
     */
    public String login(AuthRequestDto dto) {

        SystemUser user = userRepository.findByEmail(dto.getEmail())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Invalid credentials"));

        if (!passwordEncoder.matches(
                dto.getPassword(),
                user.getPasswordHash())) {

            throw new BusinessValidationException(
                    "Invalid credentials"
            );
        }

        return jwtService.generateToken(
        user.getEmail(),
        user.getRole(),
        user.getId()
);
    }

    /**
     * Get user by email
     */
    public SystemUser getUserByEmail(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        ));
    }

    /**
     * Get user by id
     */
    public SystemUser getUserById(Long id) {

        return userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        ));
    }
}
