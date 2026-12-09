import { httpClient } from "../httpClient";

export interface IAnalyzeResponseAnswer {
  fieldId: string;
  answer: string;
}

export interface IAnalyzeResponsesRequest {
  answers: IAnalyzeResponseAnswer[];
}

interface AnalyzeResponsesResponse {
  data: {
    formId: string;
    result: unknown;
  };
}

export async function analyzeResponses(
  companyId: string,
  formId: string,
  payload: IAnalyzeResponsesRequest
) {
  const { data: response } = await httpClient.post<AnalyzeResponsesResponse>(
    `/companies/${companyId}/forms/${formId}/responses/analyze`,
    payload,
    { skipAuth: false }
  );
  const result = response.data?.result;

  if (typeof result !== "string") {
    throw new Error("A análise retornou um resultado inválido");
  }

  return result;
}
