import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CustomerService } from '../../service/customer.service';
import { buildCustomerForm, extractServerError } from '../../shared/customer-form';
import { CustomerFormFieldsComponent } from '../../shared/customer-form-fields/customer-form-fields.component';

@Component({
  selector: 'app-customer-create',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CustomerFormFieldsComponent],
  templateUrl: './customer-create.component.html',
  styleUrls: ['../../shared/customer-form-page.css']
})
export class CustomerCreateComponent {

  private customerService = inject(CustomerService);
  private router = inject(Router);

  customerForm = buildCustomerForm(inject(NonNullableFormBuilder));
  serverError: string | null = null;
  saving = false;

  save() {
    this.serverError = null;
    if (this.customerForm.invalid) {
      this.customerForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.customerService.createCustomer(this.customerForm.getRawValue()).subscribe({
      next: () => {
        this.saving = false;
        this.router.navigateByUrl('/');
      },
      error: (err) => {
        this.saving = false;
        this.serverError = extractServerError(err, 'Failed to add customer. Please try again.');
      }
    });
  }
}
