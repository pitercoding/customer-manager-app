package com.pitercoding.customermanager;

import com.pitercoding.customermanager.entity.Customer;
import com.pitercoding.customermanager.repository.CustomerRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import java.util.ArrayList;
import java.util.List;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Pagination against a real (in-memory) database: page sizes, totals and ordering. */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:pagination;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password="
})
@AutoConfigureMockMvc
class CustomerPaginationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private CustomerRepository repository;

    @BeforeEach
    void seed() {
        repository.deleteAll();
        List<Customer> customers = new ArrayList<>();
        // 23 customers, inserted in reverse order to prove the API sorts them
        for (int i = 23; i >= 1; i--) {
            Customer customer = new Customer();
            customer.setName(String.format("Customer %02d", i));
            customer.setEmail("customer" + i + "@example.com");
            customer.setPhone("+5511912345678");
            customers.add(customer);
        }
        repository.saveAll(customers);
    }

    @Test
    void firstPageHasTenCustomersSortedByName() throws Exception {
        mockMvc.perform(get("/api/customers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(10))
                .andExpect(jsonPath("$.content[0].name").value("Customer 01"))
                .andExpect(jsonPath("$.content[9].name").value("Customer 10"))
                .andExpect(jsonPath("$.page").value(0))
                .andExpect(jsonPath("$.size").value(10))
                .andExpect(jsonPath("$.totalElements").value(23))
                .andExpect(jsonPath("$.totalPages").value(3));
    }

    @Test
    void lastPageHasTheRemainingCustomers() throws Exception {
        mockMvc.perform(get("/api/customers").param("page", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(3))
                .andExpect(jsonPath("$.content[0].name").value("Customer 21"))
                .andExpect(jsonPath("$.content[2].name").value("Customer 23"));
    }

    @Test
    void pageBeyondTheEndIsEmptyButKeepsTheTotals() throws Exception {
        mockMvc.perform(get("/api/customers").param("page", "9"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(0))
                .andExpect(jsonPath("$.totalElements").value(23))
                .andExpect(jsonPath("$.totalPages").value(3));
    }

    @Test
    void customSizeIsHonored() throws Exception {
        mockMvc.perform(get("/api/customers").param("size", "25"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(23))
                .andExpect(jsonPath("$.totalPages").value(1));
    }
}
