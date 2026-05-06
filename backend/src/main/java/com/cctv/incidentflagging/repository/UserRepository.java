package com.cctv.incidentflagging.repository;

import com.cctv.incidentflagging.model.AppUser;
import com.cctv.incidentflagging.model.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<AppUser, Long> {
    Optional<AppUser> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    List<AppUser> findByRoleOrderByNameAsc(UserRole role);
}
