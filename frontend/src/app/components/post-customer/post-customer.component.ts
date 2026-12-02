import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CustomerService } from '../../service/customer.service';
import { buildCustomerForm, extractServerError } from '../../shared/customer-form';

@Component({
  selector: 'app-post-customer',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './post-customer.component.html',
  styleUrls: ['./post-customer.component.css']
})
export class PostCustomerComponent {

  private customerService = inject(CustomerService);
  private router = inject(Router);

  postCustomerForm = buildCustomerForm(inject(NonNullableFormBuilder));
  serverError: string | null = null;
  saving = false;

  get fields() {
    return this.postCustomerForm.controls;
  }

  postCustomer() {
    this.serverError = null;
    if (this.postCustomerForm.invalid) {
      this.postCustomerForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.customerService.postCustomer(this.postCustomerForm.getRawValue()).subscribe({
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
