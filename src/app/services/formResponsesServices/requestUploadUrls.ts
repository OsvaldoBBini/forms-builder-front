import { httpClient } from "../httpClient";
import type { IResponseUploadUrls } from "./types";

interface ResponseEnvelope<T> {
  data: T;
}

export async function requestUploadUrls(
  companyId: string,
  customerId: string,
  formId: string,
) {
  const { data: response } = await httpClient.post<ResponseEnvelope<IResponseUploadUrls>>(
    `/companies/${companyId}/customers/${customerId}/forms/${formId}/responses/upload-urls`,
    undefined,
    { skipAuth: false },
  );
  return response.data;
}
