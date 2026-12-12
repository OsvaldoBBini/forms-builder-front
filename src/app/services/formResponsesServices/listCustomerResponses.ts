import { httpClient } from "../httpClient";
import type { IResponseSummary } from "./types";

interface ResponseEnvelope<T> {
  data: T;
}

interface ListResponsesData {
  items: IResponseSummary[];
}

export async function listCustomerResponses(companyId: string, customerId: string) {
  const { data: response } = await httpClient.get<ResponseEnvelope<ListResponsesData>>(
    `/companies/${companyId}/customers/${customerId}/responses`,
    { skipAuth: false },
  );
  return response.data.items;
}
