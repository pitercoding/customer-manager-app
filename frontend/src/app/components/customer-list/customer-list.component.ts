import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CustomerService, PAGE_SIZE } from '../../service/customer.service';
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

  // Pagination (page is zero-based, as in the API)
  page = 0;
  totalPages = 0;
  totalElements = 0;
  /** True while another page is being fetched, to prevent double clicks on the pager. */
  paging = false;

  constructor(private customerService: CustomerService) {}

  ngOnInit() {
    this.loadCustomers();
  }

  loadCustomers(page = this.page) {
    // Only show the full "loading" state on the first load, so the list does not flicker afterwards
    this.loading = this.customers.length === 0;
    this.paging = true;
    this.loadError = null;
    this.customerService.getCustomers(page, PAGE_SIZE).subscribe({
      next: (res) => {
        // Deleting the last customer of the last page leaves it empty: step back one page
        if (res.content.length === 0 && res.page > 0 && res.totalPages > 0) {
          this.loadCustomers(res.totalPages - 1);
          return;
        }
        this.customers = res.content;
        this.page = res.page;
        this.totalPages = res.totalPages;
        this.totalElements = res.totalElements;
        this.loading = false;
        this.paging = false;
      },
      error: (err) => {
        this.loadError = extractServerError(err, 'Failed to load customers. Please try again.');
        this.loading = false;
        this.paging = false;
      }
    });
  }

  previousPage() {
    if (this.page > 0) {
      this.loadCustomers(this.page - 1);
    }
  }

  nextPage() {
    if (this.page < this.totalPages - 1) {
      this.loadCustomers(this.page + 1);
    }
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
