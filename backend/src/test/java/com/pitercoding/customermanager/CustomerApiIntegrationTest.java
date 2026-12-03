package com.pitercoding.customermanager;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Full-stack test: real Spring context, real Flyway migration and Hibernate schema
 * validation, running on in-memory H2 in PostgreSQL mode (no external database needed).
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:customers;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password="
})
@AutoConfigureMockMvc
class CustomerApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void customerLifecycle() throws Exception {
        String body = "{\"name\":\"Alma Negra\",\"email\":\"alma.negra@example.com\",\"phone\":\"+5511912345678\"}";

        MvcResult created = mockMvc.perform(post("/api/customers")
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andReturn();
        String id = created.getResponse().getContentAsString().replaceAll(".*\"id\":(\\d+).*", "$1");
        assertThat(id).matches("\\d+");

        mockMvc.perform(get("/api/customers/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Alma Negra"));

        mockMvc.perform(put("/api/customers/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body.replace("Alma Negra", "Alma Negra Jr")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Alma Negra Jr"));

        mockMvc.perform(delete("/api/customers/" + id)).andExpect(status().isNoContent());
        mockMvc.perform(get("/api/customers/" + id)).andExpect(status().isNotFound());
    }
}
