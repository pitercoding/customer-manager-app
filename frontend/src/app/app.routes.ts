import { Routes } from '@angular/router';
import { CustomerListComponent } from './components/customer-list/customer-list.component';
import { CustomerCreateComponent } from './components/customer-create/customer-create.component';
import { CustomerEditComponent } from './components/customer-edit/customer-edit.component';

export const routes: Routes = [
  { path: '', component: CustomerListComponent },
  { path: 'customers/new', component: CustomerCreateComponent },
  { path: 'customers/:id/edit', component: CustomerEditComponent },
];
