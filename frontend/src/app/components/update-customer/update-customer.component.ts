import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { CustomerService } from '../../service/customer.service';
import { buildCustomerForm, extractServerError } from '../../shared/customer-form';

@Component({
  selector: 'app-update-customer',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './update-customer.component.html',
  styleUrls: ['./update-customer.component.css'],
})
export class UpdateCustomerComponent implements OnInit {

  private activatedRoute = inject(ActivatedRoute);
  private service = inject(CustomerService);
  private router = inject(Router);

  id!: number;
  updateCustomerForm = buildCustomerForm(inject(NonNullableFormBuilder));
  loading = true;
  loadError: string | null = null;
  serverError: string | null = null;
  saving = false;

  get fields() {
    return this.updateCustomerForm.controls;
  }

  ngOnInit(): void {
    const idParam = this.activatedRoute.snapshot.paramMap.get('id');
    const parsed = Number(idParam);
    if (!idParam || !Number.isInteger(parsed)) {
      this.loadError = 'Invalid customer id.';
      this.loading = false;
      return;
    }

    this.id = parsed;
    this.getCustomerById();
  }

  getCustomerById(): void {
    this.loading = true;
    this.loadError = null;
    this.service.getCustomerById(this.id).subscribe({
      next: (res) => {
        this.updateCustomerForm.patchValue({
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

  updateCustomer() {
    this.serverError = null;
    if (this.updateCustomerForm.invalid) {
      this.updateCustomerForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.service.updateCustomer(this.id, this.updateCustomerForm.getRawValue()).subscribe({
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
