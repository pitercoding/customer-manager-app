import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CustomerService } from '../../service/customer.service';
import { Customer } from '../../service/customer.model';
import { extractServerError } from '../../shared/customer-form';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.css']
})
export class CustomerListComponent implements OnInit {

  customers: Customer[] = [];
  loading = true;
  loadError: string | null = null;
  deleteError: string | null = null;
  /** Id of the customer whose deletion is waiting for confirmation. */
  pendingDeleteId: number | null = null;

  constructor(private customerService: CustomerService) {}

  ngOnInit() {
    this.loadCustomers();
  }

  loadCustomers() {
    // Only show the loading state on the first load, so the list does not flicker after a delete
    this.loading = this.customers.length === 0;
    this.loadError = null;
    this.customerService.getCustomers().subscribe({
      next: (res) => {
        this.customers = res;
        this.loading = false;
      },
      error: (err) => {
        this.loadError = extractServerError(err, 'Failed to load customers. Please try again.');
        this.loading = false;
      }
    });
  }

  requestDelete(id: number) {
    this.deleteError = null;
    this.pendingDeleteId = id;
  }

  cancelDelete() {
    this.pendingDeleteId = null;
  }

  deleteCustomer(id: number) {
    this.deleteError = null;
    this.customerService.deleteCustomer(id).subscribe({
      next: () => {
        this.pendingDeleteId = null;
        this.loadCustomers();
      },
      error: (err) => {
        this.pendingDeleteId = null;
        this.deleteError = extractServerError(err, 'Failed to delete the customer. Please try again.');
      }
    });
  }
}
