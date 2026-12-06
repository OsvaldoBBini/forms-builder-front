import type { IField } from "@/view/pages/builder/hooks/useFormBuilder";
import { httpClient } from "../httpClient";

export interface IFields{
  formId: string;
  aiPrompt: string;
  fields: IField[];
}

interface UpdateFieldsResponse { data: { formId: string } }

export async function updateFields(companyId: string, formData: IFields) {
  const { fields, formId, aiPrompt } = formData;
  const { data: response } = await httpClient.put<UpdateFieldsResponse>(`/companies/${companyId}/forms/${formId}/fields`, { fields, aiPrompt }, {skipAuth: false});
  const { data } = response
  return data.formId
}
