import type { IAiPrompt, IField } from "@/view/pages/builder/hooks/useFormBuilder";
import { httpClient } from "../httpClient";

interface FormsResponse { data: { fields: IField[]; aiPrompt?: IAiPrompt | string } }

export async function getFields(companyId: string, formId: string) {
  const { data: response } = await httpClient.get<FormsResponse>(`/companies/${companyId}/forms/${formId}/fields`, {skipAuth: false});
  const { data } = response;
  const aiPrompt = typeof data.aiPrompt === "string"
    ? { prompt: data.aiPrompt, enabled: false }
    : {
        prompt: data.aiPrompt?.prompt ?? "",
        enabled: data.aiPrompt?.enabled ?? false
      };

  return {
    fields: data.fields ?? [],
    aiPrompt
  };
}
