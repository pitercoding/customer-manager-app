import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { CustomerEditComponent } from './customer-edit.component';
import { CustomerService } from '../../service/customer.service';

describe('CustomerEditComponent', () => {
  let component: CustomerEditComponent;
  let fixture: ComponentFixture<CustomerEditComponent>;
  let service: jasmine.SpyObj<CustomerService>;
  let router: Router;

  const customer = { id: 7, name: 'Tripa Seca', email: 'tripa.seca@example.com', phone: '+5511933333333' };

  async function setup(idParam: string | null) {
    service = jasmine.createSpyObj<CustomerService>('CustomerService', ['getCustomer', 'updateCustomer']);
    service.getCustomer.and.returnValue(of(customer));

    await TestBed.configureTestingModule({
      imports: [CustomerEditComponent],
      providers: [
        provideRouter([]),
        { provide: CustomerService, useValue: service },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => idParam } } } },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);

    fixture = TestBed.createComponent(CustomerEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should load the customer and fill the form', async () => {
    await setup('7');

    expect(service.getCustomer).toHaveBeenCalledWith(7);
    expect(component.customerForm.value).toEqual({
      name: 'Tripa Seca',
      email: 'tripa.seca@example.com',
      phone: '+5511933333333',
    });
    expect(component.loading).toBeFalse();
  });

  it('should show an error and no form when the id is not numeric', async () => {
    await setup('abc');

    expect(service.getCustomer).not.toHaveBeenCalled();
    expect(component.loadError).toBe('Invalid customer id.');
    expect((fixture.nativeElement as HTMLElement).querySelector('form')).toBeNull();
  });

  it('should show the API message when the customer does not exist', async () => {
    service = jasmine.createSpyObj<CustomerService>('CustomerService', ['getCustomer', 'updateCustomer']);
    service.getCustomer.and.returnValue(
      throwError(() => ({ status: 404, error: { message: 'Customer not found with id 7' } }))
    );
    await TestBed.configureTestingModule({
      imports: [CustomerEditComponent],
      providers: [
        provideRouter([]),
        { provide: CustomerService, useValue: service },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '7' } } } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CustomerEditComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.loadError).toBe('Customer not found with id 7');
    expect((fixture.nativeElement as HTMLElement).querySelector('form')).toBeNull();
  });

  it('should not submit an invalid form', async () => {
    await setup('7');
    component.customerForm.controls.email.setValue('not-an-email');

    component.save();

    expect(service.updateCustomer).not.toHaveBeenCalled();
  });

  it('should submit changes and go back to the list', async () => {
    await setup('7');
    service.updateCustomer.and.returnValue(of({ ...customer, name: 'Tripa Seca Jr' }));
    component.customerForm.controls.name.setValue('Tripa Seca Jr');

    component.save();

    expect(service.updateCustomer).toHaveBeenCalledWith(7, {
      name: 'Tripa Seca Jr',
      email: 'tripa.seca@example.com',
      phone: '+5511933333333',
    });
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('should expose the server error message when the update fails', async () => {
    await setup('7');
    service.updateCustomer.and.returnValue(
      throwError(() => ({ error: { message: 'Customer not found with id 7' } }))
    );

    component.save();

    expect(component.serverError).toBe('Customer not found with id 7');
    expect(component.saving).toBeFalse();
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
