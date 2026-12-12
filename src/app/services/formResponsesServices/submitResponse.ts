import { httpClient } from "../httpClient";
import type { ISubmitResponseRequest, ISubmitResponseResult } from "./types";

interface ResponseEnvelope<T> {
  data: T;
}

export async function submitResponse(
  companyId: string,
  customerId: string,
  formId: string,
  payload: ISubmitResponseRequest,
) {
  const { data: response } = await httpClient.post<ResponseEnvelope<ISubmitResponseResult>>(
    `/companies/${companyId}/customers/${customerId}/forms/${formId}/responses`,
    payload,
    { skipAuth: false },
  );
  return response.data;
}
