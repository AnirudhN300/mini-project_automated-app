package com.example.employee;

import org.springframework.data.jpa.repository.JpaRepository;

public interface JobRoleRepository extends JpaRepository<JobRole, Integer> {

    boolean existsByTitleIgnoreCase(String title);
}
