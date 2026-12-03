package com.pitercoding.customermanager.repository;

import com.pitercoding.customermanager.entity.Customer;
import jakarta.persistence.PersistenceException;
import jakarta.validation.ConstraintViolationException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DataJpaTest(properties = {
        "spring.flyway.enabled=false",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
class CustomerRepositoryTest {

    @Autowired
    private CustomerRepository repository;

    @Autowired
    private TestEntityManager entityManager;

    private Customer customer(String name) {
        Customer c = new Customer();
        c.setName(name);
        c.setEmail("poucas.trancas@example.com");
        c.setPhone("+5511912345678");
        return c;
    }

    @Test
    void savePersistsCustomerAndGeneratesId() {
        Customer saved = repository.save(customer("Poucas Trancas"));

        assertThat(saved.getId()).isNotNull();
        assertThat(repository.findById(saved.getId())).isPresent();
    }

    @Test
    void deleteRemovesCustomer() {
        Customer saved = repository.save(customer("Tripa Seca"));

        repository.deleteById(saved.getId());

        assertThat(repository.existsById(saved.getId())).isFalse();
    }

    @Test
    void persistingWithoutNameIsRejected() {
        Customer invalid = customer(null);

        assertThatThrownBy(() -> entityManager.persistAndFlush(invalid))
                .isInstanceOfAny(PersistenceException.class, ConstraintViolationException.class);
    }
}
