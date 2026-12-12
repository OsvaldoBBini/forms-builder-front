import { useCompany } from "@/app/hooks/useCompany";
import { useCustomer } from "@/app/hooks/useCustomer";
import { useFields } from "@/app/hooks/useFields";
import { getFields } from "@/app/services/formsServices/getFields";
import { getForms } from "@/app/services/formsServices/getForms";
import { getCompanies } from "@/app/services/companyServices/getCompanies";
import type { FormValues } from "@/components/forms/type";
import { Card, CardContent } from "@/components/ui/card";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { useQuery } from "@tanstack/react-query";
import { BookUser } from "lucide-react";
import React, { useCallback, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useParams } from "react-router-dom";
import { useShallow } from "zustand/react/shallow";
import type { IField, IFieldOption } from "../builder/hooks/useFormBuilder";
import { useNavigateTo } from "@/hooks/useNavigateTo";
import { Button } from "@/components/ui/button";
import { InitialLoader } from "@/components/loaders/initialLoader";
import { formatCpf } from "@/utils/formatDocuments";
import { triggerToast } from "@/utils/toaster";
import { Field, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { useAnswerServices } from "./useAnswerServices";

export function Answer() {

  const { retrieveField } = useFields();
  const { handleNavigateTo } = useNavigateTo();
  
  const companyId = useCompany((state) => state.companyId);
  const { formId } = useParams<{ formId: string }>();
  const { customer, setCustomer } = useCustomer(
    useShallow((state) => ({ customer: state.customer, setCustomer: state.setCustomer })),
  );

  const { data: formFields, isPending: isFormPending, isFetching: isFetchingForm } = useQuery({
    queryKey: ['getFields', companyId, formId],
    queryFn: () => getFields(companyId as string, formId as string),
    enabled: Boolean(companyId && formId),
    refetchOnMount: "always"
  });
  const isLoadingForm = isFormPending || isFetchingForm;
  const { data: companies } = useQuery({
    queryKey: ["getCompanies"],
    queryFn: getCompanies,
    enabled: Boolean(companyId),
  });
  const { data: forms } = useQuery({
    queryKey: ["getForms", companyId],
    queryFn: () => getForms(companyId as string),
    enabled: Boolean(companyId),
  });
  const companyCnpj = companies?.find((company) => company.companyId === companyId)?.cnpj;
  const formName = forms?.find((form) => form.formId === formId)?.formName ?? formId ?? "";

  const questionFields = useMemo(
    () => formFields?.fields ?? [],
    [formFields?.fields]
  );
  const hasAiFields = questionFields.some((field) =>
    field.fieldType !== "signature" && field.aiAnalysis?.shouldAnalyse
  );
  const isAiEnabled = formFields?.aiPrompt.enabled === true && hasAiFields;
  const hasSignatureField = questionFields.some((field) => field.fieldType === "signature");
  const requiresAiAnalysisBeforeSignature = isAiEnabled && hasSignatureField;
  const requiresAiAnalysisBeforeSave = isAiEnabled;
  const [additionalObservations, setAdditionalObservations] = React.useState<string | null>(null);
  const [analysisAttempted, setAnalysisAttempted] = React.useState(false);
  const [analysisComplete, setAnalysisComplete] = React.useState(false);

  const dependency = useMemo(
    () =>
      questionFields.flatMap((field) =>
        (field.options ?? []).flatMap((option: IFieldOption) =>
          option.linkedToAnotherQuestion?.fieldId
            ? [{ ...option, fieldId: field.fieldId }]
            : [],
        ),
      ),
    [questionFields],
  );

  
  const { register, control, handleSubmit: hookFormSubmit } = useForm<FormValues>({
    defaultValues: { answers: {} }
  });

  const answers = useWatch({
    control,
    name: "answers",
  });

  const handleDisabled = useCallback(
    (field: IField) => {
      const fieldDependency = dependency.find(
        (item) => item.linkedToAnotherQuestion?.fieldId === field.fieldId,
      );
      return Boolean(
        fieldDependency && answers[fieldDependency.fieldId] !== fieldDependency.value,
      );
    },
    [dependency, answers],
  );

  const { analyze, isAnalyzing, save, isSaving } = useAnswerServices({
    companyId,
    customer,
    formId,
    formName,
    fields: questionFields,
    companyCnpj,
    isFieldDisabled: handleDisabled,
  });

  const handleAnalyze = (data: FormValues) => {
    if (analysisAttempted) return;

    setAnalysisAttempted(true);
    setAdditionalObservations("");

    const analysisAnswers = questionFields.flatMap((field) => {
      if (
        field.fieldType === "signature" ||
        !field.aiAnalysis?.shouldAnalyse ||
        handleDisabled(field)
      ) {
        return [];
      }

      const answer = data.answers[field.fieldId];
      const normalizedAnswer = Array.isArray(answer)
        ? answer.join(", ").trim()
        : typeof answer === "string"
          ? answer.trim()
          : "";

      return normalizedAnswer
        ? [{ fieldId: field.fieldId, answer: normalizedAnswer }]
        : [];
    });

    if (analysisAnswers.length === 0) {
      triggerToast({
        toastType: "error",
        toastMessage: "Preencha ao menos uma resposta marcada para análise.",
      });
      setAnalysisComplete(true);
      return;
    }

    void analyze({ answers: analysisAnswers })
      .then(setAdditionalObservations)
      .catch(() => {
        triggerToast({
          toastType: "error",
          toastMessage: "A análise falhou. Você pode continuar e preencher as observações adicionais.",
        });
      })
      .finally(() => setAnalysisComplete(true));
  };

  const handleSubmit = hookFormSubmit(async (data: FormValues, event) => {
    const submitter = (event?.nativeEvent as SubmitEvent | undefined)?.submitter;
    if (submitter instanceof HTMLButtonElement && submitter.value === "analyze") {
      handleAnalyze(data);
      return;
    }

    if (requiresAiAnalysisBeforeSave && (!analysisComplete || isAnalyzing)) {
      triggerToast({
        toastType: "error",
        toastMessage: "Avalie as respostas antes de salvar.",
      });
      return;
    }

    try {
      await save({ values: data, iaAnalysis: additionalObservations ?? "" });
      triggerToast({
        toastType: "success",
        toastMessage: "Resposta salva com sucesso.",
      });
      setCustomer(null);
      handleNavigateTo("/");
    } catch (error) {
      triggerToast({
        toastType: "error",
        toastMessage: error instanceof Error
          ? error.message
          : "Não foi possível salvar a resposta. Tente novamente.",
      });
    }
  });

  const handleCancel = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setCustomer(null);
    handleNavigateTo("/");
  };

  const additionalObservationsCard =
    analysisComplete && additionalObservations !== null ? (
      <Card key="additional-observations">
        <CardContent>
          <Field>
            <FieldLabel htmlFor="additional-observations">
              Observações adicionais
            </FieldLabel>
            <Textarea
              id="additional-observations"
              value={additionalObservations}
              onChange={(event) => setAdditionalObservations(event.target.value)}
              maxLength={1000}
              className="min-h-32 resize-y"
            />
          </Field>
        </CardContent>
      </Card>
    ) : null;

  return (
    <div className="flex flex-col gap-4 mb-4">
      {isLoadingForm ? (
        <InitialLoader customText="Carregando formulário para resposta..." />
      ) : (
        <>
          {customer && (
            <Item variant="muted" size="xs">
              <ItemMedia variant="icon">
                <BookUser />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Cliente selecionado</ItemTitle>
                <ItemDescription>
                  <span>
                    {customer.fullName} CPF: {formatCpf(customer.cpf)}
                  </span>
                </ItemDescription>
              </ItemContent>
            </Item>
          )}

          <form className="flex flex-col gap-4" id="answer" onSubmit={handleSubmit}>
            {questionFields.map((field) => {
              const FieldComponent = retrieveField(field.fieldType) as React.ElementType;

              const isDisabled = handleDisabled(field) || (
                field.fieldType === "signature" &&
                requiresAiAnalysisBeforeSignature &&
                !analysisComplete
              )
              
              return (
                <React.Fragment key={field.fieldId}>
                  {field.fieldType === "signature" && additionalObservationsCard}
                  <Card>
                    <CardContent>
                      <FieldComponent
                        {...field}
                        name={`answers.${field.fieldId}`}
                        register={register}
                        control={control}
                        disabled={isDisabled}
                      />
                    </CardContent>
                  </Card>
                </React.Fragment>
              )
            })}

            {!hasSignatureField && additionalObservationsCard}

            <div className="flex justify-end gap-2">
              <Button variant="destructive" onClick={handleCancel} disabled={isSaving}>Cancelar</Button>
              {isAiEnabled &&
                (!analysisAttempted || isAnalyzing) && (
                <Button
                  type="submit"
                  variant="outline"
                  value="analyze"
                  disabled={isAnalyzing || isSaving}
                >
                  {isAnalyzing && <Spinner data-icon="inline-start" />}
                  {isAnalyzing ? "Analisando..." : "Avaliar"}
                </Button>
              )}
              {(!requiresAiAnalysisBeforeSave || analysisComplete) && (
                <Button
                  type="submit"
                  form="answer"
                  disabled={isAnalyzing || isSaving}
                >
                  {isSaving && <Spinner data-icon="inline-start" />}
                  {isSaving ? "Salvando..." : "Salvar"}
                </Button>
              )}
            </div>
          </form>
        </>
      )}
    </div>
  )
}
