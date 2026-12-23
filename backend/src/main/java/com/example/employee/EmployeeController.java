package com.example.employee;

import org.springframework.web.bind.annotation.*;
import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final List<Employee> employees = Arrays.asList(
        new Employee(1, "Anirudh", "DevOps Engineer"),
        new Employee(2, "Dhanush", "Java Developer"),
        new Employee(3, "Swati", "QA Engineer")
    );

    @GetMapping
    public List<Employee> getEmployees() {
        return employees;
    }

    @GetMapping("/{id}")
    public Employee getEmployee(@PathVariable int id) {
        return employees.stream()
                .filter(employee -> employee.getId() == id)
                .findFirst()
                .orElse(null);
    }
}
