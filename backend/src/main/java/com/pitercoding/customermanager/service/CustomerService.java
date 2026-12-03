package com.pitercoding.customermanager.service;

import com.pitercoding.customermanager.entity.Customer;
import com.pitercoding.customermanager.exception.CustomerNotFoundException;
import com.pitercoding.customermanager.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;

    public Customer createCustomer(Customer customer) {
        // Ignore any client-supplied id so a POST always creates a new row
        customer.setId(null);
        return customerRepository.save(customer);
    }

    public Page<Customer> getCustomers(int page, int size) {
        // Fixed, deterministic order so pages do not overlap or skip rows between requests
        Sort sort = Sort.by(Sort.Order.asc("name").ignoreCase(), Sort.Order.asc("id"));
        Pageable pageable = PageRequest.of(page, size, sort);
        return customerRepository.findAll(pageable);
    }

    public Customer getCustomer(Long id) {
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
        Customer existing = getCustomer(id);
        existing.setName(data.getName());
        existing.setEmail(data.getEmail());
        existing.setPhone(data.getPhone());
        return customerRepository.save(existing);
    }
}
