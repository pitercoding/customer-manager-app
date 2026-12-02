import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { GetAllCustomersComponent } from './get-all-customers.component';
import { CustomerService } from '../../service/customer.service';

describe('GetAllCustomersComponent', () => {
  let fixture: ComponentFixture<GetAllCustomersComponent>;
  let service: jasmine.SpyObj<CustomerService>;

  const customers = [
    { id: 1, name: 'Racha Cuca', email: 'racha.cuca@example.com', phone: '+5511911111111' },
    { id: 2, name: 'Quase Nada', email: 'quase.nada@example.com', phone: '+5511922222222' },
  ];

  function create() {
    fixture = TestBed.createComponent(GetAllCustomersComponent);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    service = jasmine.createSpyObj<CustomerService>('CustomerService', ['getAllCustomer', 'deleteCustomer']);
    service.getAllCustomer.and.returnValue(of(customers));
    service.deleteCustomer.and.returnValue(of(null));

    await TestBed.configureTestingModule({
      imports: [GetAllCustomersComponent],
      providers: [provideRouter([]), { provide: CustomerService, useValue: service }],
    }).compileComponents();
  });

  it('should render one row per customer', () => {
    create();

    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Racha Cuca');
    expect(rows[1].textContent).toContain('quase.nada@example.com');
  });

  it('should delete a customer and reload the list', () => {
    create();
    service.getAllCustomer.calls.reset();

    fixture.componentInstance.deleteCustomer(1);

    expect(service.deleteCustomer).toHaveBeenCalledWith(1);
    expect(service.getAllCustomer).toHaveBeenCalledTimes(1);
  });

  it('should keep an empty list when loading fails', () => {
    service.getAllCustomer.and.returnValue(throwError(() => new Error('network')));
    spyOn(console, 'error');

    create();

    expect(fixture.componentInstance.customers).toEqual([]);
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(0);
  });
});
