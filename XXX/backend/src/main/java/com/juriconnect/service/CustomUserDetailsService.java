package com.juriconnect.service;

import com.juriconnect.model.User;
import com.juriconnect.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        // Normalizar email (lowercase e trim) para garantir busca correta
        String normalizedEmail = email != null ? email.trim().toLowerCase() : null;
        System.out.println("CustomUserDetailsService - Buscando usuário com email: " + normalizedEmail);
        
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + normalizedEmail));
        
        System.out.println("CustomUserDetailsService - Usuário encontrado: ID=" + user.getId() + ", Nome=" + user.getFullName() + ", Role=" + user.getRole());
        return user;
    }
}

