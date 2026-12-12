import { jsPDF } from "jspdf";
import type { ICustomer } from "../customersServices/getCustomers";
import type { IField } from "@/view/pages/builder/hooks/useFormBuilder";
import { formatBirthDate, formatCnpj, formatCpf } from "@/utils/formatDocuments";
import { SIGNATURE_CONSENT_TEXT, SIGNATURE_CONSENT_VERSION } from "@/components/forms/signatureConsent";
import type { IResponseAnswer } from "./types";

interface GenerateResponsePdfOptions {
  formName: string;
  fields: IField[];
  answers: IResponseAnswer[];
  iaAnalysis?: string;
  customer: ICustomer;
  companyCnpj: string;
  signatureDataUrl?: string;
}

export function generateResponsePdf(options: GenerateResponsePdfOptions) {
  const {
    formName,
    fields,
    answers,
    iaAnalysis,
    customer,
    companyCnpj,
    signatureDataUrl,
  } = options;
  const pdf = new jsPDF();
  const margin = 18;
  const fieldSpacing = 8;
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const textWidth = pageWidth - margin * 2;
  let y = 20;

  const addText = (text: string, size = 11, bold = false) => {
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size);
    const lines = pdf.splitTextToSize(text || "—", textWidth) as string[];
    for (const line of lines) {
      if (y > pageHeight - margin) {
        pdf.addPage();
        y = margin;
      }
      pdf.text(line, margin, y);
      y += size * 0.48 + 2;
    }
  };

  addText(formName, 18, true);
  y += 3;
  addText("Dados da empresa", 12, true);
  addText(`CNPJ da empresa: ${formatCnpj(companyCnpj)}`);
  y += 5;
  addText("Dados do cliente", 12, true);
  addText(`Cliente: ${customer.fullName}`);
  addText(`CPF: ${formatCpf(customer.cpf)}`);
  addText(`Data de nascimento: ${customer.birthDate ? formatBirthDate(customer.birthDate) : "—"}`);
  y += 5;

  const answerByFieldId = new Map(answers.map(({ fieldId, answer }) => [fieldId, answer]));
  for (const field of fields) {
    if (field.fieldType === "signature") continue;
    addText(field.label, 12, true);
    if (field.description) addText(field.description, 9);
    const answer = answerByFieldId.get(field.fieldId);
    addText(Array.isArray(answer) ? answer.join(", ") : answer ?? "");
    y += fieldSpacing;
  }

  if (iaAnalysis?.trim()) {
    y += 2;
    addText("Observações adicionais", 12, true);
    addText(iaAnalysis.trim());
  }

  if (signatureDataUrl) {
    addText("Consentimento", 12, true);
    addText(SIGNATURE_CONSENT_TEXT);
    addText(`Versão do aviso: ${SIGNATURE_CONSENT_VERSION}`);
    addText("Aceito pelo cliente.");
    y += 4;
    addText("Assinatura do cliente", 12, true);
    if (y + 28 > pageHeight - margin) {
      pdf.addPage();
      y = margin;
    }
    pdf.addImage(signatureDataUrl, "PNG", margin, y, 70, 24);
    y += 29;
    addText(customer.fullName, 10, true);
    addText(`CPF: ${formatCpf(customer.cpf)}`, 10);
  }

  return pdf.output("blob");
}
