import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Customer, CustomerPayload } from './customer.model';
import { environment } from '../../environments/environment';

const BASE_URL = environment.apiBaseUrl;

@Injectable({
  providedIn: 'root'  // service available globally
})
export class CustomerService {

  constructor(private http: HttpClient) {}

  // POST - create new customer
  createCustomer(customer: CustomerPayload): Observable<Customer> {
    return this.http.post<Customer>(`${BASE_URL}/api/customer`, customer);
  }

  // GET - all customers
  getCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${BASE_URL}/api/customers`);
  }

  // GET - customer by id
  getCustomer(id: number): Observable<Customer> {
    return this.http.get<Customer>(`${BASE_URL}/api/customer/${id}`);
  }

  // PUT - update customer by id
  updateCustomer(id: number, customer: CustomerPayload): Observable<Customer> {
    return this.http.put<Customer>(`${BASE_URL}/api/customer/${id}`, customer);
  }

  // DELETE - delete customer by id
  deleteCustomer(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/api/customer/${id}`);
  }
}
