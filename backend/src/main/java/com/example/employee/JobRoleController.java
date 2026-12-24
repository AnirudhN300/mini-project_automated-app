package com.example.employee;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/job-roles")
public class JobRoleController {

    private final JobRoleRepository jobRoleRepository;
    private final EmployeeRepository employeeRepository;

    public JobRoleController(
            JobRoleRepository jobRoleRepository,
            EmployeeRepository employeeRepository) {
        this.jobRoleRepository = jobRoleRepository;
        this.employeeRepository = employeeRepository;
    }

    @GetMapping
    public List<JobRole> getJobRoles() {
        return jobRoleRepository.findAll();
    }

    @GetMapping("/{id}")
    public JobRole getJobRole(@PathVariable Integer id) {
        return findJobRole(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public JobRole addJobRole(@RequestBody JobRole jobRole) {
        String title = jobRole.getTitle() == null
                ? "" : jobRole.getTitle().trim();

        if (title.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Job role title is required");
        }

        if (jobRoleRepository.existsByTitleIgnoreCase(title)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Job role already exists");
        }

        jobRole.setId(null);
        jobRole.setTitle(title);
        return jobRoleRepository.save(jobRole);
    }

    @PutMapping("/{id}")
    public JobRole updateJobRole(
            @PathVariable Integer id,
            @RequestBody JobRole updatedJobRole) {

        JobRole jobRole = findJobRole(id);
        String title = updatedJobRole.getTitle() == null
                ? "" : updatedJobRole.getTitle().trim();

        if (title.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Job role title is required");
        }

        if (!jobRole.getTitle().equalsIgnoreCase(title)
                && jobRoleRepository.existsByTitleIgnoreCase(title)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Job role already exists");
        }

        jobRole.setTitle(title);
        jobRole.setDescription(updatedJobRole.getDescription());

        return jobRoleRepository.save(jobRole);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteJobRole(@PathVariable Integer id) {
        JobRole jobRole = findJobRole(id);

        boolean inUse = employeeRepository.findAll().stream()
                .anyMatch(employee -> employee.getRole() != null
                        && employee.getRole().equalsIgnoreCase(jobRole.getTitle()));

        if (inUse) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete a job role assigned to employees");
        }

        jobRoleRepository.delete(jobRole);
    }

    private JobRole findJobRole(Integer id) {
        return jobRoleRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Job role not found"));
    }
}
