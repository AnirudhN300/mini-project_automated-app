package com.example.employee;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class EmployeeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private EmployeeRepository repository;

    private Integer anirudhId;

    @BeforeEach
    void setUp() {
        repository.deleteAll();

        Employee anirudh = repository.save(new Employee(
                null, "Anirudh", "DevOps Engineer",
                "IT", "anirudh@example.com", "Active"));

        repository.save(new Employee(
                null, "Dhanush", "Java Developer",
                "Engineering", "dhanush@example.com", "Active"));

        repository.save(new Employee(
                null, "Swati", "QA Engineer",
                "Quality Assurance", "swati@example.com", "Active"));

        anirudhId = anirudh.getId();
    }

    @Test
    void shouldReturnAllEmployees() throws Exception {
        mockMvc.perform(get("/api/employees"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[?(@.name == 'Anirudh')]").exists())
                .andExpect(jsonPath("$[?(@.name == 'Dhanush')]").exists())
                .andExpect(jsonPath("$[?(@.name == 'Swati')]").exists());
    }

    @Test
    void shouldReturnEmployeeById() throws Exception {
        mockMvc.perform(get("/api/employees/" + anirudhId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Anirudh"))
                .andExpect(jsonPath("$.role").value("DevOps Engineer"));
    }

    @Test
    void shouldReturn404ForUnknownEmployee() throws Exception {
        mockMvc.perform(get("/api/employees/999999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldCreateEmployee() throws Exception {
        mockMvc.perform(post("/api/employees")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                        "name": "Rahul",
                        "role": "Cloud Engineer",
                        "department": "IT",
                        "email": "rahul@example.com",
                        "status": "Active"
                    }
                    """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.name").value("Rahul"))
                .andExpect(jsonPath("$.department").value("IT"));
    }

    @Test
    void shouldUpdateEmployee() throws Exception {
        mockMvc.perform(put("/api/employees/" + anirudhId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                        "name": "Anirudh Updated",
                        "role": "Senior DevOps Engineer",
                        "department": "Cloud",
                        "email": "anirudh@example.com",
                        "status": "Active"
                    }
                    """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Anirudh Updated"))
                .andExpect(jsonPath("$.department").value("Cloud"));
    }

    @Test
    void shouldDeleteEmployee() throws Exception {
        mockMvc.perform(delete("/api/employees/" + anirudhId))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/employees/" + anirudhId))
                .andExpect(status().isNotFound());
    }
}
