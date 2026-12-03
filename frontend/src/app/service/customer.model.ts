// Model representing a Customer entity
export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
}

// Data sent to the API when creating or updating a customer (the id is assigned by the server)
export type CustomerPayload = Omit<Customer, 'id'>;

// One page of results, as returned by GET /api/customers
export interface Page<T> {
  content: T[];
  page: number;      // zero-based page index
  size: number;
  totalElements: number;
  totalPages: number;
}
