import { httpClient } from "../httpClient";

export async function deleteCustomer(companyId: string, customerId: string) {
  await httpClient.delete(
    `/companies/${companyId}/customers/${customerId}`,
    { skipAuth: false }
  );
}
