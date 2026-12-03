import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { CustomerService } from '../../service/customer.service';
import { buildCustomerForm, extractServerError } from '../../shared/customer-form';
import { CustomerFormFieldsComponent } from '../../shared/customer-form-fields/customer-form-fields.component';

@Component({
  selector: 'app-customer-edit',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, CustomerFormFieldsComponent],
  templateUrl: './customer-edit.component.html',
  styleUrls: ['../../shared/customer-form-page.css'],
})
export class CustomerEditComponent implements OnInit {

  private activatedRoute = inject(ActivatedRoute);
  private service = inject(CustomerService);
  private router = inject(Router);

  id!: number;
  customerForm = buildCustomerForm(inject(NonNullableFormBuilder));
  loading = true;
  loadError: string | null = null;
  serverError: string | null = null;
  saving = false;

  ngOnInit(): void {
    const idParam = this.activatedRoute.snapshot.paramMap.get('id');
    const parsed = Number(idParam);
    if (!idParam || !Number.isInteger(parsed)) {
      this.loadError = 'Invalid customer id.';
      this.loading = false;
      return;
    }

    this.id = parsed;
    this.loadCustomer();
  }

  loadCustomer(): void {
    this.loading = true;
    this.loadError = null;
    this.service.getCustomer(this.id).subscribe({
      next: (res) => {
        this.customerForm.patchValue({
          name: res.name,
          email: res.email,
          phone: res.phone
        });
        this.loading = false;
      },
      error: (err) => {
        this.loadError = extractServerError(err, 'Failed to load the customer. Please try again.');
        this.loading = false;
      }
    });
  }

  save() {
    this.serverError = null;
    if (this.customerForm.invalid) {
      this.customerForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.service.updateCustomer(this.id, this.customerForm.getRawValue()).subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.saving = false;
        this.serverError = extractServerError(err, 'Failed to update customer. Please try again.');
      }
    });
  }
}
