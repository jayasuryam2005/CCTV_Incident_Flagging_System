package com.cctv.incidentflagging.service;

import com.cctv.incidentflagging.dto.UserDto;
import com.cctv.incidentflagging.exception.ResourceNotFoundException;
import com.cctv.incidentflagging.model.AppUser;
import com.cctv.incidentflagging.model.UserRole;
import com.cctv.incidentflagging.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final ApiMapper apiMapper;

    public UserService(UserRepository userRepository, ApiMapper apiMapper) {
        this.userRepository = userRepository;
        this.apiMapper = apiMapper;
    }

    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(apiMapper::toUserDto)
                .toList();
    }

    public List<UserDto> getPersonnel() {
        return userRepository.findByRoleOrderByNameAsc(UserRole.USER).stream()
                .map(apiMapper::toUserDto)
                .toList();
    }

    public UserDto getUserById(Long id) {
        return apiMapper.toUserDto(getEntityById(id));
    }

    public AppUser getEntityById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }
}
