package com.example.employee;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/departments")
public class DepartmentController {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;

    public DepartmentController(
            DepartmentRepository departmentRepository,
            EmployeeRepository employeeRepository) {
        this.departmentRepository = departmentRepository;
        this.employeeRepository = employeeRepository;
    }

    @GetMapping
    public List<Department> getDepartments() {
        return departmentRepository.findAll();
    }

    @GetMapping("/{id}")
    public Department getDepartment(@PathVariable Integer id) {
        return findDepartment(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Department addDepartment(@RequestBody Department department) {
        String name = department.getName() == null
                ? "" : department.getName().trim();

        if (name.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Department name is required");
        }

        if (departmentRepository.existsByNameIgnoreCase(name)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Department already exists");
        }

        department.setId(null);
        department.setName(name);
        return departmentRepository.save(department);
    }

    @PutMapping("/{id}")
    public Department updateDepartment(
            @PathVariable Integer id,
            @RequestBody Department updatedDepartment) {

        Department department = findDepartment(id);
        String name = updatedDepartment.getName() == null
                ? "" : updatedDepartment.getName().trim();

        if (name.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Department name is required");
        }

        if (!department.getName().equalsIgnoreCase(name)
                && departmentRepository.existsByNameIgnoreCase(name)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Department already exists");
        }

        department.setName(name);
        department.setDescription(updatedDepartment.getDescription());

        return departmentRepository.save(department);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDepartment(@PathVariable Integer id) {
        Department department = findDepartment(id);

        boolean inUse = employeeRepository.findAll().stream()
                .anyMatch(employee -> employee.getDepartment() != null
                        && employee.getDepartment().equalsIgnoreCase(department.getName()));

        if (inUse) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete a department assigned to employees");
        }

        departmentRepository.delete(department);
    }

    private Department findDepartment(Integer id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Department not found"));
    }
}
