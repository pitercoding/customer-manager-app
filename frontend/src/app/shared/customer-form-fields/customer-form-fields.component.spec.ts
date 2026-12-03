import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NonNullableFormBuilder } from '@angular/forms';
import { CustomerFormFieldsComponent } from './customer-form-fields.component';
import { CustomerForm, buildCustomerForm } from '../customer-form';

@Component({
  imports: [CustomerFormFieldsComponent],
  template: '<app-customer-form-fields [form]="form" />',
})
class HostComponent {
  form: CustomerForm = buildCustomerForm(TestBed.inject(NonNullableFormBuilder));
}

describe('CustomerFormFieldsComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  const root = () => fixture.nativeElement as HTMLElement;
  const input = (id: string) => root().querySelector(`#${id}`) as HTMLInputElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render the name, email and phone inputs', () => {
    expect(input('name')).not.toBeNull();
    expect(input('email')).not.toBeNull();
    expect(input('phone')).not.toBeNull();
  });

  it('should not show errors before a field is touched', () => {
    expect(root().querySelector('#name-error')?.textContent?.trim()).toBe('');
  });

  it('should show validation messages once a field is touched', () => {
    host.form.controls.name.markAsTouched();
    host.form.controls.email.setValue('ana@example');
    host.form.controls.email.markAsTouched();
    fixture.detectChanges();

    expect(root().querySelector('#name-error')?.textContent).toContain('Name is required.');
    expect(root().querySelector('#email-error')?.textContent).toContain('valid domain');
    expect(input('name').getAttribute('aria-invalid')).toBe('true');
  });

  it('should write typed values into the form', () => {
    const name = input('name');
    name.value = 'Alma Negra';
    name.dispatchEvent(new Event('input'));

    expect(host.form.controls.name.value).toBe('Alma Negra');
  });
});
