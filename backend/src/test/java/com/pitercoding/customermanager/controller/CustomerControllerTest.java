package com.pitercoding.customermanager.controller;

import com.pitercoding.customermanager.entity.Customer;
import com.pitercoding.customermanager.exception.CustomerNotFoundException;
import com.pitercoding.customermanager.service.CustomerService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(CustomerController.class)
class CustomerControllerTest {

    private static final String VALID_BODY =
            "{\"name\":\"Racha Cuca\",\"email\":\"racha.cuca@example.com\",\"phone\":\"+5511912345678\"}";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private CustomerService service;

    private Customer customer() {
        Customer c = new Customer();
        c.setId(1L);
        c.setName("Racha Cuca");
        c.setEmail("racha.cuca@example.com");
        c.setPhone("+5511912345678");
        return c;
    }

    @Test
    void listReturnsCustomers() throws Exception {
        when(service.getCustomers()).thenReturn(List.of(customer()));

        mockMvc.perform(get("/api/customers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Racha Cuca"));
    }

    @Test
    void getByIdReturnsCustomer() throws Exception {
        when(service.getCustomer(1L)).thenReturn(customer());

        mockMvc.perform(get("/api/customer/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("racha.cuca@example.com"));
    }

    @Test
    void getByIdReturns404WhenMissing() throws Exception {
        when(service.getCustomer(9L)).thenThrow(new CustomerNotFoundException(9L));

        mockMvc.perform(get("/api/customer/9"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Customer not found with id 9"));
    }

    @Test
    void getByIdReturns400WhenIdIsNotNumeric() throws Exception {
        mockMvc.perform(get("/api/customer/abc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid value for parameter 'id'"));
    }

    @Test
    void createReturnsSavedCustomer() throws Exception {
        when(service.createCustomer(any(Customer.class))).thenReturn(customer());

        mockMvc.perform(post("/api/customer").contentType(MediaType.APPLICATION_JSON).content(VALID_BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1));
    }

    @Test
    void createReturns400WithFieldErrorsWhenInvalid() throws Exception {
        String invalid = "{\"name\":\"x\",\"email\":\"bad\",\"phone\":\"1\"}";

        mockMvc.perform(post("/api/customer").contentType(MediaType.APPLICATION_JSON).content(invalid))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.errors.name").exists())
                .andExpect(jsonPath("$.errors.email").exists())
                .andExpect(jsonPath("$.errors.phone").exists());
        verifyNoInteractions(service);
    }

    @Test
    void createReturns400WhenJsonIsMalformed() throws Exception {
        mockMvc.perform(post("/api/customer").contentType(MediaType.APPLICATION_JSON).content("{bad"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Malformed JSON request body"));
    }

    @Test
    void updateReturnsUpdatedCustomer() throws Exception {
        when(service.updateCustomer(eq(1L), any(Customer.class))).thenReturn(customer());

        mockMvc.perform(put("/api/customer/1").contentType(MediaType.APPLICATION_JSON).content(VALID_BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Racha Cuca"));
    }

    @Test
    void updateReturns404WhenMissing() throws Exception {
        when(service.updateCustomer(eq(9L), any(Customer.class))).thenThrow(new CustomerNotFoundException(9L));

        mockMvc.perform(put("/api/customer/9").contentType(MediaType.APPLICATION_JSON).content(VALID_BODY))
                .andExpect(status().isNotFound());
    }

    @Test
    void deleteReturns204() throws Exception {
        mockMvc.perform(delete("/api/customer/1"))
                .andExpect(status().isNoContent());
    }

    @Test
    void deleteReturns404WhenMissing() throws Exception {
        doThrow(new CustomerNotFoundException(9L)).when(service).deleteCustomer(9L);

        mockMvc.perform(delete("/api/customer/9"))
                .andExpect(status().isNotFound());
    }

    @Test
    void unexpectedErrorReturns500WithoutLeakingDetails() throws Exception {
        when(service.getCustomers()).thenThrow(new IllegalStateException("db password is hunter2"));

        mockMvc.perform(get("/api/customers"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.message").value("Internal server error"));
    }

    @Test
    void corsAllowsConfiguredOriginOnly() throws Exception {
        mockMvc.perform(options("/api/customers")
                        .header("Origin", "http://localhost:4200")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:4200"));

        mockMvc.perform(options("/api/customers")
                        .header("Origin", "https://evil.example")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isForbidden());
    }
}
