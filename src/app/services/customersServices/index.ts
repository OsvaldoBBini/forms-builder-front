import { createCustomers } from "./createCustomers";
import { deleteCustomer } from "./deleteCustomer";
import { getCustomers } from "./getCustomers";
import { updateCustomers } from "./updateCustomers";

export const customersServices = {
  getCustomers,
  createCustomers,
  updateCustomers,
  deleteCustomer
}
