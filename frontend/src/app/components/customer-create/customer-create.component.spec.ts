import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { NEVER, of, throwError } from 'rxjs';
import { CustomerCreateComponent } from './customer-create.component';
import { CustomerService } from '../../service/customer.service';

describe('CustomerCreateComponent', () => {
  let component: CustomerCreateComponent;
  let fixture: ComponentFixture<CustomerCreateComponent>;
  let service: jasmine.SpyObj<CustomerService>;
  let router: Router;

  const validValue = {
    name: 'Poucas Trancas',
    email: 'poucas.trancas@example.com',
    phone: '+55 11 91234-5678',
  };

  beforeEach(async () => {
    service = jasmine.createSpyObj<CustomerService>('CustomerService', ['createCustomer']);
    await TestBed.configureTestingModule({
      imports: [CustomerCreateComponent],
      providers: [provideRouter([]), { provide: CustomerService, useValue: service }],
    }).compileComponents();

    router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);

    fixture = TestBed.createComponent(CustomerCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should start with an invalid form', () => {
    expect(component.customerForm.valid).toBeFalse();
  });

  it('should validate the name length', () => {
    const name = component.customerForm.controls.name;
    name.setValue('ab');
    expect(name.errors?.['minlength']).toBeTruthy();
    name.setValue('abc');
    expect(name.valid).toBeTrue();
  });

  it('should reject emails without a valid domain', () => {
    const email = component.customerForm.controls.email;
    email.setValue('racha.cuca@example');
    expect(email.invalid).toBeTrue();
    email.setValue('racha.cuca@example.com.br');
    expect(email.valid).toBeTrue();
  });

  it('should reject malformed phone numbers', () => {
    const phone = component.customerForm.controls.phone;
    phone.setValue('abc');
    expect(phone.errors?.['pattern']).toBeTruthy();
    phone.setValue('+55 11 91234-5678');
    expect(phone.valid).toBeTrue();
  });

  it('should show field errors in the page after a failed submit', () => {
    component.save();
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Name is required.');
    expect(text).toContain('Email is required.');
    expect(text).toContain('Phone is required.');
  });

  it('should not call the API when the form is invalid', () => {
    component.save();

    expect(service.createCustomer).not.toHaveBeenCalled();
    expect(component.customerForm.controls.name.touched).toBeTrue();
  });

  it('should submit a valid form and go back to the list', () => {
    service.createCustomer.and.returnValue(of({ id: 1, ...validValue }));
    component.customerForm.setValue(validValue);

    component.save();

    expect(service.createCustomer).toHaveBeenCalledWith(validValue);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
  });

  it('should disable the save button while the request is in flight', () => {
    service.createCustomer.and.returnValue(NEVER);
    component.customerForm.setValue(validValue);

    component.save();
    fixture.detectChanges();

    const button = (fixture.nativeElement as HTMLElement).querySelector('button[type="submit"]') as HTMLButtonElement;
    expect(button.disabled).toBeTrue();
  });

  it('should show the field errors returned by the API', () => {
    service.createCustomer.and.returnValue(
      throwError(() => ({ error: { message: 'Validation failed', errors: { email: 'Email must be valid' } } }))
    );
    component.customerForm.setValue(validValue);

    component.save();

    expect(component.serverError).toBe('Email must be valid');
    expect(component.saving).toBeFalse();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('should show the API message when there are no field errors', () => {
    service.createCustomer.and.returnValue(throwError(() => ({ error: { message: 'Validation failed' } })));
    component.customerForm.setValue(validValue);

    component.save();

    expect(component.serverError).toBe('Validation failed');
  });

  it('should explain that the server is unreachable', () => {
    service.createCustomer.and.returnValue(throwError(() => ({ status: 0 })));
    component.customerForm.setValue(validValue);

    component.save();

    expect(component.serverError).toContain('Could not reach the server');
  });

  it('should fall back to a generic message for unknown errors', () => {
    service.createCustomer.and.returnValue(throwError(() => ({ status: 500 })));
    component.customerForm.setValue(validValue);

    component.save();

    expect(component.serverError).toContain('Failed to add customer');
  });
});
