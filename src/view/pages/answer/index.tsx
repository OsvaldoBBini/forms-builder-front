/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCompany } from "@/app/hooks/useCompany";
import { useCustomer } from "@/app/hooks/useCustomer";
import { useFields } from "@/app/hooks/useFields";
import { getFields } from "@/app/services/formsServices/getFields";
import type { FormValues } from "@/components/forms/type";
import { Card, CardContent } from "@/components/ui/card";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { useMutation, useQuery } from "@tanstack/react-query";
import { BookUser } from "lucide-react";
import React, { useCallback, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useParams } from "react-router-dom";
import { useShallow } from "zustand/react/shallow";
import type { IFieldOption } from "../builder/hooks/useFormBuilder";
import { useNavigateTo } from "@/hooks/useNavigateTo";
import { Button } from "@/components/ui/button";
import { InitialLoader } from "@/components/loaders/initialLoader";
import { formatCpf } from "@/utils/formatDocuments";
import { formsServices } from "@/app/services/formsServices";
import type { IAnalyzeResponsesRequest } from "@/app/services/formsServices/analyzeResponses";
import { triggerToast } from "@/utils/toaster";
import { Field, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";

export function Answer() {

  const { retrieveField } = useFields();
  const { handleNavigateTo } = useNavigateTo();
  
  const companyId = useCompany((state) => state.companyId);
  const { formId, answerId } = useParams<{ formId: string; answerId: string }>();
  const { customer } = useCustomer(useShallow(state => ({ customer: state.customer })));

  const { data: formFields, isPending: isFormPending, isFetching: isFetchingForm } = useQuery({
    queryKey: ['getFields', companyId, formId],
    queryFn: () => getFields(companyId as string, formId as string),
    enabled: Boolean(companyId && formId),
    refetchOnMount: "always"
  });
  const isLoadingForm = isFormPending || isFetchingForm;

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
  const [additionalObservations, setAdditionalObservations] = React.useState<string | null>(null);
  const [analysisAttempted, setAnalysisAttempted] = React.useState(false);
  const [analysisComplete, setAnalysisComplete] = React.useState(false);

  const dependency = useMemo(() => { return questionFields.flatMap((field) => 
    { 
      const haveDependency = (field.options ?? []).flatMap((option: IFieldOption) => {
       const dependentFileId = option?.linkedToAnotherQuestion?.fieldId
       return dependentFileId ? [{ ...option, fieldId: field.fieldId }] : []
      });
      return haveDependency
    }
  )
  }, [questionFields]);

  
  const { register, control, handleSubmit: hookFormSubmit } = useForm<FormValues>({
    defaultValues: { answers: {} }
  });

  const answers = useWatch({
    control,
    name: "answers",
  });

  const handleDisabled = useCallback((field: any) => {
    const hasFileId = dependency.find((item: any) => item.linkedToAnotherQuestion?.fieldId === field.fieldId)

    const currentAnswer = hasFileId && answers[hasFileId.fieldId]
    const unlockFieldAnswer = hasFileId && hasFileId.value
    
    return currentAnswer !== unlockFieldAnswer
  }, [dependency, answers])

  const { mutate: analyzeResponses, isPending: isAnalyzing } = useMutation({
    mutationKey: ["analyzeResponses", companyId, formId],
    mutationFn: (payload: IAnalyzeResponsesRequest) => {
      if (!companyId || !formId) {
        throw new Error("Não foi possível identificar o formulário para análise");
      }

      return formsServices.analyzeResponses(companyId, formId, payload);
    },
    onSuccess: setAdditionalObservations,
    onError: () => {
      triggerToast({
        toastType: "error",
        toastMessage: "A análise falhou. Você pode continuar e preencher as observações adicionais.",
      });
    },
    onSettled: () => setAnalysisComplete(true),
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

    analyzeResponses({ answers: analysisAnswers });
  };

  const handleSubmit = hookFormSubmit(async (data: FormValues, event) => {
    const submitter = (event?.nativeEvent as SubmitEvent | undefined)?.submitter;
    if (submitter instanceof HTMLButtonElement && submitter.value === "analyze") {
      handleAnalyze(data);
      return;
    }

    if (requiresAiAnalysisBeforeSignature && (!analysisComplete || isAnalyzing)) {
      triggerToast({
        toastType: "error",
        toastMessage: "Avalie as respostas antes de assinar e salvar.",
      });
      return;
    }

    console.log({data, answerId});
  });

  const handleCancel = (e: any) => {
    e.preventDefault();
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
              <Button variant="destructive" onClick={handleCancel}>Cancelar</Button>
              {isAiEnabled &&
                (!analysisAttempted || isAnalyzing) && (
                <Button
                  type="submit"
                  variant="outline"
                  value="analyze"
                  disabled={isAnalyzing}
                >
                  {isAnalyzing && <Spinner data-icon="inline-start" />}
                  {isAnalyzing ? "Analisando..." : "Avaliar"}
                </Button>
              )}
              {(!requiresAiAnalysisBeforeSignature || analysisComplete) && (
                <Button
                  type="submit"
                  form="answer"
                  disabled={isAnalyzing}
                >
                  Salvar
                </Button>
              )}
            </div>
          </form>
        </>
      )}
    </div>
  )
}
