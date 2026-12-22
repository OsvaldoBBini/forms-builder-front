import { useMutation } from "@tanstack/react-query";
import type { FormValues } from "@/components/forms/type";
import type { ICustomer } from "@/app/services/customersServices/getCustomers";
import type { IField } from "../builder/hooks/useFormBuilder";
import { formsServices } from "@/app/services/formsServices";
import type { IAnalyzeResponsesRequest } from "@/app/services/formsServices/analyzeResponses";
import { formResponsesServices } from "@/app/services/formResponsesServices";
import type { IResponseAnswer } from "@/app/services/formResponsesServices";
import { SIGNATURE_CONSENT_TEXT, SIGNATURE_CONSENT_VERSION } from "@/components/forms/signatureConsent";
import { formatBirthDate } from "@/utils/formatDocuments";

interface UseAnswerServicesOptions {
  companyId: string | null;
  customer: ICustomer | null;
  formId: string | undefined;
  formName: string;
  fields: IField[];
  companyCnpj: string | undefined;
  isFieldDisabled: (field: IField) => boolean;
}

interface SaveResponseInput {
  values: FormValues;
  iaAnalysis: string;
}

function isSignatureAnswer(
  value: FormValues["answers"][string] | undefined,
): value is { signature: string; consent: boolean } {
  return Boolean(
    value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      "signature" in value &&
      "consent" in value,
  );
}

function toResponseAnswers(
  fields: IField[],
  values: FormValues,
  isFieldDisabled: (field: IField) => boolean,
): IResponseAnswer[] {
  return fields.reduce<IResponseAnswer[]>((answers, field) => {
    if (field.fieldType === "signature" || isFieldDisabled(field)) return answers;
    const answer = values.answers[field.fieldId];
    if (typeof answer === "string") {
      answers.push({ fieldId: field.fieldId, answer });
      return answers;
    }
    if (Array.isArray(answer) && answer.every((item) => typeof item === "string")) {
      answers.push({ fieldId: field.fieldId, answer });
    }
    return answers;
  }, []);
}

export function useAnswerServices({
  companyId,
  customer,
  formId,
  formName,
  fields,
  companyCnpj,
  isFieldDisabled,
}: UseAnswerServicesOptions) {
  const analysisMutation = useMutation({
    mutationKey: ["analyzeResponses", companyId, formId],
    mutationFn: (payload: IAnalyzeResponsesRequest) => {
      if (!companyId || !formId) {
        throw new Error("Não foi possível identificar o formulário para análise.");
      }
      return formsServices.analyzeResponses(companyId, formId, payload);
    },
  });

  const saveMutation = useMutation({
    mutationKey: ["submitResponse", companyId, customer?.customerId, formId],
    mutationFn: async ({ values, iaAnalysis }: SaveResponseInput) => {
      if (!companyId || !customer || !formId || !companyCnpj) {
        throw new Error("Não foi possível identificar a empresa, cliente ou formulário.");
      }
      if (!customer.birthDate?.trim()) {
        throw new Error("Cadastre a data de nascimento do cliente antes de salvar a resposta.");
      }
      if (iaAnalysis.length > 1000) {
        throw new Error("A análise deve ter no máximo 1.000 caracteres.");
      }

      const signatureFields = fields.filter((field) => field.fieldType === "signature");
      if (signatureFields.length > 1) {
        throw new Error("O formulário não pode ter mais de um campo de assinatura.");
      }

      const signatureField = signatureFields[0];
      const requiresSignature = Boolean(signatureField && !isFieldDisabled(signatureField));
      const signatureValue = signatureField
        ? values.answers[signatureField.fieldId]
        : undefined;
      const signatureAnswer =
        requiresSignature && isSignatureAnswer(signatureValue) ? signatureValue : undefined;

      if (requiresSignature && !signatureAnswer?.signature) {
        throw new Error("A assinatura do cliente é obrigatória.");
      }
      if (requiresSignature && !signatureAnswer?.consent) {
        throw new Error("É necessário aceitar o aviso de consentimento.");
      }

      const visibleFields = fields.filter((field) => !isFieldDisabled(field));
      const answers = toResponseAnswers(fields, values, isFieldDisabled);
      const { generateResponsePdf } = await import(
        "@/app/services/formResponsesServices/generateResponsePdf.tsx"
      );
      const pdf = await generateResponsePdf({
        formName,
        fields: visibleFields,
        answers,
        iaAnalysis,
        customer,
        companyCnpj,
        ...(signatureAnswer?.signature ? { signatureDataUrl: signatureAnswer.signature } : {}),
      });

      const uploads = await formResponsesServices.requestUploadUrls(
        companyId,
        customer.customerId,
        formId,
      );
      const uploadTasks = [
        formResponsesServices.uploadResponseFile(
          uploads.uploads.pdf.url,
          pdf,
          uploads.uploads.pdf.contentType,
        ),
      ];

      if (signatureAnswer?.signature) {
        const signatureUpload = uploads.uploads.signature;
        if (!signatureUpload) {
          throw new Error("A API não retornou uma URL para enviar a assinatura.");
        }
        const signatureBlob = await fetch(signatureAnswer.signature).then((response) =>
          response.blob(),
        );
        uploadTasks.push(
          formResponsesServices.uploadResponseFile(
            signatureUpload.url,
            signatureBlob,
            signatureUpload.contentType,
          ),
        );
      }
      await Promise.all(uploadTasks);

      return formResponsesServices.submitResponse(
        companyId,
        customer.customerId,
        formId,
        {
          responseId: uploads.responseId,
          ...(iaAnalysis.trim() ? { iaAnalysis: iaAnalysis.trim() } : {}),
          answers,
          ...(signatureAnswer?.signature
            ? {
                consent: {
                  accepted: true,
                  noticeVersion: SIGNATURE_CONSENT_VERSION,
                  noticeText: SIGNATURE_CONSENT_TEXT,
                },
                companyCnpj,
                signer: {
                  fullName: customer.fullName,
                  cpf: customer.cpf,
                  birthDate: formatBirthDate(customer.birthDate),
                },
                answersConfirmed: true,
              }
            : {}),
        },
      );
    },
  });

  return {
    analyze: analysisMutation.mutateAsync,
    isAnalyzing: analysisMutation.isPending,
    save: saveMutation.mutateAsync,
    isSaving: saveMutation.isPending,
  };
}
