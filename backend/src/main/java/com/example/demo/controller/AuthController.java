package com.example.demo.controller;

import com.example.demo.dto.AuthRequestDto;
import com.example.demo.dto.AuthResponseDto;
import com.example.demo.dto.RegisterDto;
import com.example.demo.entity.SystemUser;
import com.example.demo.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /**
     * Register a new user
     */
    @PostMapping("/register")
    public ResponseEntity<String> register(
            @Valid @RequestBody RegisterDto request) {
        authService.register(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body("User registered successfully");
    }

    /**
     * Login and generate JWT
     */
    @PostMapping("/login")
public ResponseEntity<AuthResponseDto> login(
        @Valid @RequestBody AuthRequestDto request) {

    SystemUser user = authService.getUserByEmail(request.getEmail());

    String token = authService.login(request);

    AuthResponseDto.UserInfo userInfo =
            new AuthResponseDto.UserInfo(
                    user.getId(),
                    user.getEmail(),
                    user.getName(),
                    user.getRole().name()
            );

    AuthResponseDto response =
            new AuthResponseDto(
                    token,
                    user.getRole().name(),
                    user.getId(),
                    userInfo
            );

    return ResponseEntity.ok(response);
}

}