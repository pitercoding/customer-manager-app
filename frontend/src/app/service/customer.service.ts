import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Customer, CustomerPayload, Page } from './customer.model';
import { environment } from '../../environments/environment';

const BASE_URL = environment.apiBaseUrl;

/** Number of customers shown per page. */
export const PAGE_SIZE = 10;

@Injectable({
  providedIn: 'root'  // service available globally
})
export class CustomerService {

  constructor(private http: HttpClient) {}

  // POST - create new customer
  createCustomer(customer: CustomerPayload): Observable<Customer> {
    return this.http.post<Customer>(`${BASE_URL}/api/customers`, customer);
  }

  // GET - one page of customers (zero-based page index)
  getCustomers(page = 0, size = PAGE_SIZE): Observable<Page<Customer>> {
    return this.http.get<Page<Customer>>(`${BASE_URL}/api/customers`, { params: { page, size } });
  }

  // GET - customer by id
  getCustomer(id: number): Observable<Customer> {
    return this.http.get<Customer>(`${BASE_URL}/api/customers/${id}`);
  }

  // PUT - update customer by id
  updateCustomer(id: number, customer: CustomerPayload): Observable<Customer> {
    return this.http.put<Customer>(`${BASE_URL}/api/customers/${id}`, customer);
  }

  // DELETE - delete customer by id
  deleteCustomer(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/api/customers/${id}`);
  }
}
