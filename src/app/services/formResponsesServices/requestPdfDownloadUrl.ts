import { httpClient } from "../httpClient";
import type { IResponsePdfDownloadUrl } from "./types";

interface ResponseEnvelope<T> {
  data: T;
}

export async function requestPdfDownloadUrl(
  companyId: string,
  customerId: string,
  responseId: string,
) {
  const { data: response } = await httpClient.get<ResponseEnvelope<IResponsePdfDownloadUrl>>(
    `/companies/${companyId}/customers/${customerId}/responses/${responseId}/pdf`,
    { skipAuth: false },
  );
  return response.data;
}
