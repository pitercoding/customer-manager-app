import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CustomerService } from './customer.service';
import { environment } from '../../environments/environment';

describe('CustomerService', () => {
  let service: CustomerService;
  let http: HttpTestingController;
  const api = environment.apiBaseUrl;
  const customer = { id: 1, name: 'Racha Cuca', email: 'racha.cuca@example.com', phone: '+5511912345678' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CustomerService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should POST a new customer', () => {
    service.postCustomer(customer).subscribe((res) => expect(res).toEqual(customer));

    const req = http.expectOne(`${api}/api/customer`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(customer);
    req.flush(customer);
  });

  it('should GET all customers', () => {
    service.getAllCustomer().subscribe((res) => expect(res).toEqual([customer]));

    const req = http.expectOne(`${api}/api/customers`);
    expect(req.request.method).toBe('GET');
    req.flush([customer]);
  });

  it('should GET a customer by id', () => {
    service.getCustomerById(1).subscribe((res) => expect(res).toEqual(customer));

    const req = http.expectOne(`${api}/api/customer/1`);
    expect(req.request.method).toBe('GET');
    req.flush(customer);
  });

  it('should PUT an updated customer', () => {
    service.updateCustomer(1, customer).subscribe();

    const req = http.expectOne(`${api}/api/customer/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(customer);
    req.flush(customer);
  });

  it('should DELETE a customer', () => {
    service.deleteCustomer(1).subscribe();

    const req = http.expectOne(`${api}/api/customer/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('should propagate HTTP errors to the caller', () => {
    let status = 0;
    service.getCustomerById(99).subscribe({ error: (err) => (status = err.status) });

    http.expectOne(`${api}/api/customer/99`).flush(
      { message: 'Customer not found with id 99' },
      { status: 404, statusText: 'Not Found' }
    );
    expect(status).toBe(404);
  });
});
