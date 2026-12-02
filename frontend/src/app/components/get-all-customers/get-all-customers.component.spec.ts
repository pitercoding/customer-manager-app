import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NEVER, of, throwError } from 'rxjs';
import { GetAllCustomersComponent } from './get-all-customers.component';
import { CustomerService } from '../../service/customer.service';

describe('GetAllCustomersComponent', () => {
  let fixture: ComponentFixture<GetAllCustomersComponent>;
  let service: jasmine.SpyObj<CustomerService>;

  const customers = [
    { id: 1, name: 'Racha Cuca', email: 'racha.cuca@example.com', phone: '+5511911111111' },
    { id: 2, name: 'Quase Nada', email: 'quase.nada@example.com', phone: '+5511922222222' },
  ];

  const root = () => fixture.nativeElement as HTMLElement;

  function create() {
    fixture = TestBed.createComponent(GetAllCustomersComponent);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    service = jasmine.createSpyObj<CustomerService>('CustomerService', ['getAllCustomer', 'deleteCustomer']);
    service.getAllCustomer.and.returnValue(of(customers));
    service.deleteCustomer.and.returnValue(of(undefined));

    await TestBed.configureTestingModule({
      imports: [GetAllCustomersComponent],
      providers: [provideRouter([]), { provide: CustomerService, useValue: service }],
    }).compileComponents();
  });

  it('should render one row per customer', () => {
    create();

    const rows = root().querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Racha Cuca');
    expect(rows[1].textContent).toContain('quase.nada@example.com');
  });

  it('should show a loading message while the request is in flight', () => {
    service.getAllCustomer.and.returnValue(NEVER);

    create();

    expect(root().querySelector('[role="status"]')?.textContent).toContain('Loading customers');
    expect(root().querySelector('table')).toBeNull();
  });

  it('should show an empty state when there are no customers', () => {
    service.getAllCustomer.and.returnValue(of([]));

    create();

    expect(root().textContent).toContain('No customers yet');
    expect(root().querySelector('table')).toBeNull();
  });

  it('should show an error with a retry button when loading fails', () => {
    service.getAllCustomer.and.returnValue(throwError(() => ({ status: 0 })));

    create();

    expect(root().querySelector('[role="alert"]')?.textContent).toContain('Could not reach the server');

    service.getAllCustomer.and.returnValue(of(customers));
    (root().querySelector('[role="alert"] button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(root().querySelectorAll('tbody tr').length).toBe(2);
  });

  it('should ask for confirmation before deleting', () => {
    create();

    fixture.componentInstance.requestDelete(1);
    fixture.detectChanges();

    expect(service.deleteCustomer).not.toHaveBeenCalled();
    expect(root().textContent).toContain('Delete this customer?');
  });

  it('should dismiss the confirmation without deleting', () => {
    create();
    fixture.componentInstance.requestDelete(1);

    fixture.componentInstance.cancelDelete();
    fixture.detectChanges();

    expect(service.deleteCustomer).not.toHaveBeenCalled();
    expect(root().textContent).not.toContain('Delete this customer?');
  });

  it('should delete a customer and reload the list', () => {
    create();
    service.getAllCustomer.calls.reset();

    fixture.componentInstance.deleteCustomer(1);

    expect(service.deleteCustomer).toHaveBeenCalledWith(1);
    expect(service.getAllCustomer).toHaveBeenCalledTimes(1);
  });

  it('should show an error and keep the list when deleting fails', () => {
    create();
    service.deleteCustomer.and.returnValue(
      throwError(() => ({ error: { message: 'Customer not found with id 1' } }))
    );

    fixture.componentInstance.deleteCustomer(1);
    fixture.detectChanges();

    expect(root().querySelector('[role="alert"]')?.textContent).toContain('Customer not found with id 1');
    expect(root().querySelectorAll('tbody tr').length).toBe(2);
  });
});
