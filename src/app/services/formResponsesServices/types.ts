export interface IResponseAnswer {
  fieldId: string;
  answer: string | string[];
}

export interface IResponseConsent {
  accepted: boolean;
  noticeVersion: string;
  noticeText: string;
}

export interface IResponseSigner {
  fullName: string;
  cpf: string;
  birthDate: string;
}

export interface ISubmitResponseRequest {
  responseId: string;
  iaAnalysis?: string;
  answers: IResponseAnswer[];
  consent?: IResponseConsent;
  companyCnpj?: string;
  signer?: IResponseSigner;
  answersConfirmed?: boolean;
}

export interface IResponseUpload {
  url: string;
  contentType: string;
}

export interface IResponseUploadUrls {
  responseId: string;
  expiresIn: number;
  uploads: {
    pdf: IResponseUpload;
    signature?: IResponseUpload;
  };
}

export interface IResponseSummary {
  responseId: string;
  formId: string;
  signedAt: string;
}

export interface IResponseField {
  fieldId: string;
  fieldType: string;
  label: string;
  description?: string;
  options?: { value: string; index: string }[];
}

export interface IResponseDetails {
  responseId: string;
  formId: string;
  companyCnpj?: string;
  fields: IResponseField[];
  answers: IResponseAnswer[];
  iaAnalysis: string;
  consent?: IResponseConsent;
  signer?: IResponseSigner;
  signedAt: string;
  files: {
    pdfSha256: string;
    signatureSha256?: string;
  };
  snapshotSha256: string;
}

export interface IResponsePdfDownloadUrl {
  url: string;
  expiresIn: number;
}

export interface ISubmitResponseResult {
  responseId: string;
  signedAt: string;
  pdfSha256: string;
  signatureSha256?: string;
  snapshotSha256: string;
}
