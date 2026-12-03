import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NEVER, of, throwError } from 'rxjs';
import { CustomerListComponent } from './customer-list.component';
import { CustomerService } from '../../service/customer.service';
import { Customer, Page } from '../../service/customer.model';

describe('CustomerListComponent', () => {
  let fixture: ComponentFixture<CustomerListComponent>;
  let service: jasmine.SpyObj<CustomerService>;

  const customers: Customer[] = [
    { id: 1, name: 'Racha Cuca', email: 'racha.cuca@example.com', phone: '+5511911111111' },
    { id: 2, name: 'Quase Nada', email: 'quase.nada@example.com', phone: '+5511922222222' },
  ];

  /** Builds an API page response. */
  const pageOf = (content: Customer[], page = 0, totalPages = 1, totalElements = content.length): Page<Customer> =>
    ({ content, page, size: 10, totalElements, totalPages });

  const root = () => fixture.nativeElement as HTMLElement;
  const button = (label: string) =>
    Array.from(root().querySelectorAll('nav button')).find((b) => b.textContent?.trim() === label) as HTMLButtonElement;

  function create() {
    fixture = TestBed.createComponent(CustomerListComponent);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    service = jasmine.createSpyObj<CustomerService>('CustomerService', ['getCustomers', 'deleteCustomer']);
    service.getCustomers.and.returnValue(of(pageOf(customers)));
    service.deleteCustomer.and.returnValue(of(undefined));

    await TestBed.configureTestingModule({
      imports: [CustomerListComponent],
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

  it('should request the first page with the page size', () => {
    create();

    expect(service.getCustomers).toHaveBeenCalledWith(0, 10);
  });

  it('should show a loading message while the request is in flight', () => {
    service.getCustomers.and.returnValue(NEVER);

    create();

    expect(root().querySelector('[role="status"]')?.textContent).toContain('Loading customers');
    expect(root().querySelector('table')).toBeNull();
  });

  it('should show an empty state when there are no customers', () => {
    service.getCustomers.and.returnValue(of(pageOf([], 0, 0, 0)));

    create();

    expect(root().textContent).toContain('No customers yet');
    expect(root().querySelector('table')).toBeNull();
  });

  it('should show an error with a retry button when loading fails', () => {
    service.getCustomers.and.returnValue(throwError(() => ({ status: 0 })));

    create();

    expect(root().querySelector('[role="alert"]')?.textContent).toContain('Could not reach the server');

    service.getCustomers.and.returnValue(of(pageOf(customers)));
    (root().querySelector('[role="alert"] button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(root().querySelectorAll('tbody tr').length).toBe(2);
  });

  describe('pagination', () => {
    it('should hide the pager when everything fits on one page', () => {
      create();

      expect(root().querySelector('nav.pager')).toBeNull();
    });

    it('should show the pager with the current page and total', () => {
      service.getCustomers.and.returnValue(of(pageOf(customers, 0, 3, 23)));

      create();

      expect(root().querySelector('.pager-info')?.textContent).toContain('Page 1 of 3 (23 customers)');
      expect(button('Previous').disabled).toBeTrue();
      expect(button('Next').disabled).toBeFalse();
    });

    it('should load the next page when clicking Next', () => {
      service.getCustomers.and.returnValue(of(pageOf(customers, 0, 3, 23)));
      create();
      service.getCustomers.and.returnValue(of(pageOf([customers[1]], 1, 3, 23)));

      button('Next').click();
      fixture.detectChanges();

      expect(service.getCustomers).toHaveBeenCalledWith(1, 10);
      expect(root().querySelectorAll('tbody tr').length).toBe(1);
      expect(root().querySelector('.pager-info')?.textContent).toContain('Page 2 of 3');
      expect(button('Previous').disabled).toBeFalse();
    });

    it('should load the previous page when clicking Previous', () => {
      service.getCustomers.and.returnValue(of(pageOf(customers, 1, 3, 23)));
      create();
      service.getCustomers.and.returnValue(of(pageOf(customers, 0, 3, 23)));

      button('Previous').click();

      expect(service.getCustomers).toHaveBeenCalledWith(0, 10);
    });

    it('should disable Next on the last page', () => {
      service.getCustomers.and.returnValue(of(pageOf(customers, 2, 3, 23)));

      create();

      expect(button('Next').disabled).toBeTrue();
    });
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

  it('should delete a customer and reload the current page', () => {
    service.getCustomers.and.returnValue(of(pageOf(customers, 1, 3, 23)));
    create();
    service.getCustomers.calls.reset();

    fixture.componentInstance.deleteCustomer(1);

    expect(service.deleteCustomer).toHaveBeenCalledWith(1);
    expect(service.getCustomers).toHaveBeenCalledOnceWith(1, 10);
  });

  it('should step back a page when deleting empties the last page', () => {
    service.getCustomers.and.returnValue(of(pageOf([customers[0]], 2, 3, 21)));
    create();
    // After the delete, page 2 no longer exists: the API answers with an empty page and 2 total pages
    service.getCustomers.and.callFake((page: number | undefined) =>
      of(page === 2 ? pageOf([], 2, 2, 20) : pageOf(customers, 1, 2, 20)));

    fixture.componentInstance.deleteCustomer(1);
    fixture.detectChanges();

    expect(fixture.componentInstance.page).toBe(1);
    expect(root().querySelectorAll('tbody tr').length).toBe(2);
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
