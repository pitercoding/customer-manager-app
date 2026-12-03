import { Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CustomerForm } from '../customer-form';

/** The name, email and phone inputs (with validation messages) shared by the add and edit screens. */
@Component({
  selector: 'app-customer-form-fields',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './customer-form-fields.component.html',
  styleUrls: ['./customer-form-fields.component.css']
})
export class CustomerFormFieldsComponent {
  form = input.required<CustomerForm>();

  get fields() {
    return this.form().controls;
  }
}
