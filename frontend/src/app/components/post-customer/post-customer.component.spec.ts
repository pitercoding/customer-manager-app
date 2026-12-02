import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { PostCustomerComponent } from './post-customer.component';
import { CustomerService } from '../../service/customer.service';

describe('PostCustomerComponent', () => {
  let component: PostCustomerComponent;
  let fixture: ComponentFixture<PostCustomerComponent>;
  let service: jasmine.SpyObj<CustomerService>;
  let router: Router;

  const validValue = {
    name: 'Poucas Trancas',
    email: 'poucas.trancas@example.com',
    phone: '+55 11 91234-5678',
  };

  beforeEach(async () => {
    service = jasmine.createSpyObj<CustomerService>('CustomerService', ['postCustomer']);
    await TestBed.configureTestingModule({
      imports: [PostCustomerComponent],
      providers: [provideRouter([]), { provide: CustomerService, useValue: service }],
    }).compileComponents();

    router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    spyOn(window, 'alert');
    spyOn(console, 'error');
    spyOn(console, 'warn');
    spyOn(console, 'log');

    fixture = TestBed.createComponent(PostCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should start with an invalid form', () => {
    expect(component.postCustomerForm.valid).toBeFalse();
  });

  it('should validate the name length', () => {
    const name = component.postCustomerForm.get('name')!;
    name.setValue('ab');
    expect(name.errors?.['minlength']).toBeTruthy();
    name.setValue('abc');
    expect(name.valid).toBeTrue();
  });

  it('should reject emails without a valid domain', () => {
    const email = component.postCustomerForm.get('email')!;
    email.setValue('racha.cuca@example');
    expect(email.invalid).toBeTrue();
    email.setValue('racha.cuca@example.com.br');
    expect(email.valid).toBeTrue();
  });

  it('should reject malformed phone numbers', () => {
    const phone = component.postCustomerForm.get('phone')!;
    phone.setValue('abc');
    expect(phone.errors?.['pattern']).toBeTruthy();
    phone.setValue('+55 11 91234-5678');
    expect(phone.valid).toBeTrue();
  });

  it('should not call the API when the form is invalid', () => {
    component.postCustomer();

    expect(service.postCustomer).not.toHaveBeenCalled();
    expect(component.postCustomerForm.get('name')!.touched).toBeTrue();
  });

  it('should submit a valid form and go back to the list', () => {
    service.postCustomer.and.returnValue(of({ id: 1, ...validValue }));
    component.postCustomerForm.setValue(validValue);

    component.postCustomer();

    expect(service.postCustomer).toHaveBeenCalledWith(validValue as any);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
  });

  it('should expose the server error message when the API rejects the request', () => {
    service.postCustomer.and.returnValue(
      throwError(() => ({ error: { message: 'Validation failed' } }))
    );
    component.postCustomerForm.setValue(validValue);

    component.postCustomer();

    expect(component.serverError).toBe('Validation failed');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('should fall back to a generic message when the server gives none', () => {
    service.postCustomer.and.returnValue(throwError(() => ({ status: 0 })));
    component.postCustomerForm.setValue(validValue);

    component.postCustomer();

    expect(component.serverError).toContain('Failed to add customer');
  });
});
