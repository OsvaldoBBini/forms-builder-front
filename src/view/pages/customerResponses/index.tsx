import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useCompany } from "@/app/hooks/useCompany";
import { getCustomers } from "@/app/services/customersServices/getCustomers";
import { getForms } from "@/app/services/formsServices/getForms";
import { formResponsesServices } from "@/app/services/formResponsesServices";
import type { IResponseSummary } from "@/app/services/formResponsesServices";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InitialLoader } from "@/components/loaders/initialLoader";
import { Header } from "@/components/header";
import { formatDate } from "@/utils/formatDate";
import { formatCnpj, formatCpf } from "@/utils/formatDocuments";
import { triggerToast } from "@/utils/toaster";
import { useNavigateTo } from "@/hooks/useNavigateTo";
import { createResponseTableColumns } from "./responseTableColumns";

function formatSignedAt(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : formatDate(date);
}

function formatAnswer(answer: string | string[] | undefined) {
  if (Array.isArray(answer)) return answer.join(", ") || "—";
  return answer?.trim() || "—";
}

export function CustomerResponses() {
  const companyId = useCompany((state) => state.companyId);
  const { customerId } = useParams<{ customerId: string }>();
  const { handleNavigateTo } = useNavigateTo();
  const [selectedResponseId, setSelectedResponseId] = useState<string | null>(null);
  const [downloadingResponseId, setDownloadingResponseId] = useState<string | null>(null);

  const { data: customers, isPending: isLoadingCustomers, isError: hasCustomerError, refetch: refetchCustomers } = useQuery({
    queryKey: ["getCustomers", companyId],
    queryFn: () => getCustomers(companyId as string),
    enabled: Boolean(companyId),
  });
  const { data: responses, isPending: isLoadingResponses, isError: hasResponsesError, refetch: refetchResponses } = useQuery({
    queryKey: ["customerResponses", companyId, customerId],
    queryFn: () => formResponsesServices.listCustomerResponses(companyId as string, customerId as string),
    enabled: Boolean(companyId && customerId),
  });
  const { data: forms } = useQuery({
    queryKey: ["getForms", companyId],
    queryFn: () => getForms(companyId as string),
    enabled: Boolean(companyId),
  });
  const customer = customers?.find((item) => item.customerId === customerId);
  const formNames = useMemo(
    () => new Map(forms?.map((form) => [form.formId, form.formName]) ?? []),
    [forms],
  );
  const tableRows = useMemo(
    () =>
      [...(responses ?? [])]
        .sort(
        (a, b) => Date.parse(b.signedAt) - Date.parse(a.signedAt),
        )
        .map((response) => ({
          ...response,
          formName: formNames.get(response.formId) ?? response.formId,
        })),
    [responses, formNames],
  );
  const {
    data: selectedResponse,
    isError: hasSelectedResponseError,
    refetch: refetchSelectedResponse,
  } = useQuery({
    queryKey: ["getResponse", companyId, customerId, selectedResponseId],
    queryFn: () =>
      formResponsesServices.getResponse(
        companyId as string,
        customerId as string,
        selectedResponseId as string,
      ),
    enabled: Boolean(companyId && customerId && selectedResponseId),
  });
  const isCurrentResponseLoaded =
      selectedResponse?.responseId === selectedResponseId;
  const hasSelectedResponseSigner = Boolean(
      isCurrentResponseLoaded &&
        (selectedResponse.signer?.fullName ||
          selectedResponse.signer?.cpf ||
          selectedResponse.signer?.birthDate),
  );
  const hasSelectedResponseConsent = Boolean(
      isCurrentResponseLoaded &&
        selectedResponse.consent?.accepted &&
        selectedResponse.consent.noticeText,
  );

  const handleDownload = async (response: IResponseSummary) => {
    if (!companyId || !customerId) return;
    setDownloadingResponseId(response.responseId);
    try {
      const { url } = await formResponsesServices.requestPdfDownloadUrl(
        companyId,
        customerId,
        response.responseId,
      );
      const pdfResponse = await fetch(url);
      if (!pdfResponse.ok) {
        throw new Error(`O download do PDF falhou (HTTP ${pdfResponse.status}).`);
      }

      const pdfBlob = await pdfResponse.blob();
      const downloadUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `resposta-${response.responseId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    } catch (error) {
      triggerToast({
        toastType: "error",
        toastMessage: error instanceof Error
          ? error.message
          : "Não foi possível baixar o PDF.",
      });
    } finally {
      setDownloadingResponseId(null);
    }
  };

  const answerByFieldId = new Map<string, string | string[]>(
    selectedResponse?.answers.map(({ fieldId, answer }) => [fieldId, answer]) ?? [],
  );
  const responseColumns = createResponseTableColumns({
    onView: (response) => setSelectedResponseId(response.responseId),
    onDownload: (response) => void handleDownload(response),
    downloadingResponseId,
  });

  return (
    <section className="space-y-4 pt-1">
      <Button
        variant="outline"
        size="sm"
        onClick={() => handleNavigateTo("/customers")}
      >
        <ArrowLeft data-icon="inline-start" />
        Voltar aos clientes
      </Button>

      <Header title={customer ? `Respostas de ${customer.fullName}` : "Respostas do cliente"} />

      {(isLoadingCustomers || isLoadingResponses) && (
        <InitialLoader customText="Carregando respostas do cliente..." />
      )}

      {hasCustomerError && (
        <div className="flex items-center justify-between gap-4 rounded-md border p-4" role="alert">
          <p>Não foi possível carregar os dados do cliente.</p>
          <Button variant="outline" onClick={() => void refetchCustomers()}>Tentar novamente</Button>
        </div>
      )}

      {!isLoadingCustomers && !hasCustomerError && !customer && (
        <p role="alert">Cliente não encontrado.</p>
      )}

      {hasResponsesError && (
        <div className="flex items-center justify-between gap-4 rounded-md border p-4" role="alert">
          <p>Não foi possível carregar as respostas.</p>
          <Button variant="outline" onClick={() => void refetchResponses()}>Tentar novamente</Button>
        </div>
      )}

      {!isLoadingResponses && !hasResponsesError && responses?.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Este cliente ainda não possui respostas salvas.
          </CardContent>
        </Card>
      )}

      {!isLoadingResponses && !hasResponsesError && responses && responses.length > 0 && (
        <DataTable columns={responseColumns} data={tableRows} />
      )}

      <Dialog
        open={selectedResponseId !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedResponseId(null);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              {isCurrentResponseLoaded
                ? formNames.get(selectedResponse.formId) ?? selectedResponse.formId
                : "Visualizar resposta"}
            </DialogTitle>
            <DialogDescription>
              Snapshot do formulário preenchido e assinado.
            </DialogDescription>
          </DialogHeader>

          {selectedResponseId && !isCurrentResponseLoaded && !hasSelectedResponseError && (
            <InitialLoader customText="Carregando snapshot..." />
          )}

          {hasSelectedResponseError && (
            <div className="flex items-center justify-between gap-4" role="alert">
              <p>Não foi possível carregar o snapshot.</p>
              <Button variant="outline" onClick={() => void refetchSelectedResponse()}>
                Tentar novamente
              </Button>
            </div>
          )}

          {isCurrentResponseLoaded && selectedResponse && (
            <div className="space-y-5">
              {selectedResponse.companyCnpj && (
                <section className="rounded-md border p-4">
                  <h3 className="font-medium">Empresa</h3>
                  <p className="mt-2"><strong>CNPJ:</strong> {formatCnpj(selectedResponse.companyCnpj)}</p>
                </section>
              )}

              <section className="grid gap-2 rounded-md border p-4 sm:grid-cols-2">
                {hasSelectedResponseSigner && (
                  <>
                    <p><strong>Cliente:</strong> {selectedResponse.signer?.fullName}</p>
                    <p><strong>CPF:</strong> {formatCpf(selectedResponse.signer?.cpf ?? "")}</p>
                    <p><strong>Nascimento:</strong> {selectedResponse.signer?.birthDate}</p>
                  </>
                )}
                <p>
                  <strong>{hasSelectedResponseSigner ? "Assinado em" : "Salvo em"}:</strong>{" "}
                  {formatSignedAt(selectedResponse.signedAt)}
                </p>
              </section>

              <div className="space-y-3">
                {selectedResponse.fields
                  .filter((field) => field.fieldType !== "signature")
                  .map((field) => (
                    <section key={field.fieldId} className="rounded-md border p-4">
                      <h3 className="font-medium">{field.label}</h3>
                      {field.description && (
                        <p className="mt-1 text-sm text-muted-foreground">{field.description}</p>
                      )}
                      <p className="mt-2 whitespace-pre-wrap">
                        {formatAnswer(answerByFieldId.get(field.fieldId))}
                      </p>
                    </section>
                  ))}
              </div>

              {selectedResponse.iaAnalysis && (
                <section className="rounded-md border p-4">
                  <h3 className="font-medium">Observações adicionais</h3>
                  <p className="mt-2 whitespace-pre-wrap">{selectedResponse.iaAnalysis}</p>
                </section>
              )}

              {hasSelectedResponseConsent && selectedResponse.consent && (
                <section className="rounded-md border p-4">
                  <h3 className="font-medium">Consentimento</h3>
                  <p className="mt-2 whitespace-pre-wrap">{selectedResponse.consent.noticeText}</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Versão {selectedResponse.consent.noticeVersion} · Aceito
                  </p>
                </section>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
