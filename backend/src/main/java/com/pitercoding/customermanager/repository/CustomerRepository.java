package com.pitercoding.customermanager.repository;

import com.pitercoding.customermanager.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

}
