import { httpClient } from "../httpClient";
import type { IResponseDetails } from "./types";

interface ResponseEnvelope<T> {
  data: T;
}

export async function getResponse(
  companyId: string,
  customerId: string,
  responseId: string,
) {
  const { data: response } = await httpClient.get<ResponseEnvelope<IResponseDetails>>(
    `/companies/${companyId}/customers/${customerId}/responses/${responseId}`,
    { skipAuth: false },
  );
  return response.data;
}
