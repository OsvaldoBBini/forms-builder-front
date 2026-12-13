import { httpClient } from "../httpClient";

export async function deleteForm(companyId: string, formId: string) {
  await httpClient.delete(
    `/companies/${companyId}/forms/${formId}`,
    { skipAuth: false }
  );
}
