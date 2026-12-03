package com.pitercoding.customermanager.service;

import com.pitercoding.customermanager.entity.Customer;
import com.pitercoding.customermanager.exception.CustomerNotFoundException;
import com.pitercoding.customermanager.repository.CustomerRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CustomerServiceTest {

    @Mock
    private CustomerRepository repository;

    @InjectMocks
    private CustomerService service;

    private Customer customer(Long id, String name) {
        Customer c = new Customer();
        c.setId(id);
        c.setName(name);
        c.setEmail("racha.cuca@example.com");
        c.setPhone("+5511912345678");
        return c;
    }

    @Test
    void createCustomerIgnoresClientSuppliedId() {
        when(repository.save(any(Customer.class))).thenAnswer(inv -> inv.getArgument(0));

        Customer saved = service.createCustomer(customer(99L, "Racha Cuca"));

        assertThat(saved.getId()).isNull();
        verify(repository).save(saved);
    }

    @Test
    void getCustomersReturnsTheRequestedPageSortedByNameThenId() {
        when(repository.findAll(any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(customer(1L, "Racha Cuca"))));

        Page<Customer> result = service.getCustomers(2, 10);

        assertThat(result.getContent()).hasSize(1);
        ArgumentCaptor<Pageable> captor = ArgumentCaptor.forClass(Pageable.class);
        verify(repository).findAll(captor.capture());
        Pageable pageable = captor.getValue();
        assertThat(pageable.getPageNumber()).isEqualTo(2);
        assertThat(pageable.getPageSize()).isEqualTo(10);
        assertThat(pageable.getSort().getOrderFor("name").isIgnoreCase()).isTrue();
        assertThat(pageable.getSort().getOrderFor("id")).isNotNull();
    }

    @Test
    void getCustomerReturnsCustomerWhenFound() {
        when(repository.findById(1L)).thenReturn(Optional.of(customer(1L, "Racha Cuca")));

        assertThat(service.getCustomer(1L).getName()).isEqualTo("Racha Cuca");
    }

    @Test
    void getCustomerThrowsWhenMissing() {
        when(repository.findById(5L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.getCustomer(5L))
                .isInstanceOf(CustomerNotFoundException.class)
                .hasMessageContaining("5");
    }

    @Test
    void updateCustomerCopiesFieldsAndKeepsId() {
        Customer existing = customer(1L, "Racha Cuca");
        when(repository.findById(1L)).thenReturn(Optional.of(existing));
        when(repository.save(any(Customer.class))).thenAnswer(inv -> inv.getArgument(0));

        Customer updated = service.updateCustomer(1L, customer(null, "Quase Nada"));

        assertThat(updated.getId()).isEqualTo(1L);
        assertThat(updated.getName()).isEqualTo("Quase Nada");
    }

    @Test
    void updateCustomerThrowsWhenMissing() {
        when(repository.findById(7L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.updateCustomer(7L, customer(null, "Quase Nada")))
                .isInstanceOf(CustomerNotFoundException.class);
        verify(repository, never()).save(any());
    }

    @Test
    void deleteCustomerRemovesExistingCustomer() {
        when(repository.existsById(1L)).thenReturn(true);

        service.deleteCustomer(1L);

        verify(repository).deleteById(1L);
    }

    @Test
    void deleteCustomerThrowsWhenMissing() {
        when(repository.existsById(1L)).thenReturn(false);

        assertThatThrownBy(() -> service.deleteCustomer(1L))
                .isInstanceOf(CustomerNotFoundException.class);
        verify(repository, never()).deleteById(any());
    }
}
