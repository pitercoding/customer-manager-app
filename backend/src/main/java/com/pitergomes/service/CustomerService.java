package com.pitergomes.service;

import com.pitergomes.entity.Customer;
import com.pitergomes.exception.CustomerNotFoundException;
import com.pitergomes.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;

    public Customer postCustomer(Customer customer) {
        // Ignore any client-supplied id so a POST always creates a new row
        customer.setId(null);
        return customerRepository.save(customer);
    }

    public List<Customer> getAllCustomer() {
        return customerRepository.findAll();
    }

    public Customer getCustomerById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new CustomerNotFoundException(id));
    }

    @Transactional
    public void deleteCustomer(Long id) {
        if (!customerRepository.existsById(id)) {
            throw new CustomerNotFoundException(id);
        }
        customerRepository.deleteById(id);
    }

    @Transactional
    public Customer updateCustomer(Long id, Customer data) {
        Customer existing = getCustomerById(id);
        existing.setName(data.getName());
        existing.setEmail(data.getEmail());
        existing.setPhone(data.getPhone());
        return customerRepository.save(existing);
    }
}
