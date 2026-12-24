
package com.reusehub.service;

import com.reusehub.dto.RegisterRequest;
import com.reusehub.dto.LoginRequest;
import com.reusehub.dto.UserDTO;
import com.reusehub.dto.AuthResponse;
import com.reusehub.entity.User;
import com.reusehub.repository.UserRepository;
import com.reusehub.security.JwtService;
import com.reusehub.exception.DuplicateEmailException;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public UserDTO register(RegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateEmailException(
                    "You have already registered. Please login."
            );
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setDepartment(request.getDepartment());
        user.setRole("STUDENT");

        User savedUser = userRepository.save(user);

        return UserMapper.toDTO(savedUser);
    }

    public AuthResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(
                request.getPassword(), user.getPassword())) {

            throw new RuntimeException("Invalid email or password");
        }

        UserDTO userDTO = UserMapper.toDTO(user);

        String token = jwtService.generateToken(
                user.getId(),
                user.getEmail()
        );

        return new AuthResponse(token, userDTO);
    }
}
