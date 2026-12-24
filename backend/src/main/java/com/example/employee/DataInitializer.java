package com.example.employee;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final JobRoleRepository jobRoleRepository;

    public DataInitializer(
            EmployeeRepository employeeRepository,
            DepartmentRepository departmentRepository,
            JobRoleRepository jobRoleRepository) {
        this.employeeRepository = employeeRepository;
        this.departmentRepository = departmentRepository;
        this.jobRoleRepository = jobRoleRepository;
    }

    @Override
    public void run(String... args) {

        if (employeeRepository.count() == 0) {
            employeeRepository.save(new Employee(
                    null, "Anirudh", "DevOps Engineer",
                    "IT", "anirudh@example.com", "Active"));

            employeeRepository.save(new Employee(
                    null, "Dhanush", "Java Developer",
                    "Engineering", "dhanush@example.com", "Active"));

            employeeRepository.save(new Employee(
                    null, "Swati", "QA Engineer",
                    "Quality Assurance", "swati@example.com", "Active"));
        }

        for (Employee employee : employeeRepository.findAll()) {

            String departmentName = employee.getDepartment();
            if (departmentName != null && !departmentName.isBlank()
                    && !departmentRepository.existsByNameIgnoreCase(departmentName.trim())) {
                departmentRepository.save(
                        new Department(null, departmentName.trim(), ""));
            }

            String roleTitle = employee.getRole();
            if (roleTitle != null && !roleTitle.isBlank()
                    && !jobRoleRepository.existsByTitleIgnoreCase(roleTitle.trim())) {
                jobRoleRepository.save(
                        new JobRole(null, roleTitle.trim(), ""));
            }
        }
    }
}
