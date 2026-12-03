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
    service.createCustomer(customer).subscribe((res) => expect(res).toEqual(customer));

    const req = http.expectOne(`${api}/api/customers`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(customer);
    req.flush(customer);
  });

  it('should GET the first page of customers by default', () => {
    const page = { content: [customer], page: 0, size: 10, totalElements: 1, totalPages: 1 };
    service.getCustomers().subscribe((res) => expect(res).toEqual(page));

    const req = http.expectOne((r) => r.url === `${api}/api/customers`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('0');
    expect(req.request.params.get('size')).toBe('10');
    req.flush(page);
  });

  it('should GET a specific page', () => {
    service.getCustomers(3, 10).subscribe();

    const req = http.expectOne((r) => r.url === `${api}/api/customers`);
    expect(req.request.params.get('page')).toBe('3');
    req.flush({ content: [], page: 3, size: 10, totalElements: 31, totalPages: 4 });
  });

  it('should GET a customer by id', () => {
    service.getCustomer(1).subscribe((res) => expect(res).toEqual(customer));

    const req = http.expectOne(`${api}/api/customers/1`);
    expect(req.request.method).toBe('GET');
    req.flush(customer);
  });

  it('should PUT an updated customer', () => {
    service.updateCustomer(1, customer).subscribe();

    const req = http.expectOne(`${api}/api/customers/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(customer);
    req.flush(customer);
  });

  it('should DELETE a customer', () => {
    service.deleteCustomer(1).subscribe();

    const req = http.expectOne(`${api}/api/customers/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('should propagate HTTP errors to the caller', () => {
    let status = 0;
    service.getCustomer(99).subscribe({ error: (err) => (status = err.status) });

    http.expectOne(`${api}/api/customers/99`).flush(
      { message: 'Customer not found with id 99' },
      { status: 404, statusText: 'Not Found' }
    );
    expect(status).toBe(404);
  });
});
