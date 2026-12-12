import { getResponse } from "./getResponse";
import { listCustomerResponses } from "./listCustomerResponses";
import { requestPdfDownloadUrl } from "./requestPdfDownloadUrl";
import { requestUploadUrls } from "./requestUploadUrls";
import { submitResponse } from "./submitResponse";
import { uploadResponseFile } from "./uploadResponseFile";

export const formResponsesServices = {
  getResponse,
  listCustomerResponses,
  requestPdfDownloadUrl,
  requestUploadUrls,
  submitResponse,
  uploadResponseFile,
};

export type {
  IResponseAnswer,
  IResponseConsent,
  IResponseDetails,
  IResponseField,
  IResponsePdfDownloadUrl,
  IResponseSigner,
  IResponseSummary,
  IResponseUpload,
  IResponseUploadUrls,
  ISubmitResponseRequest,
  ISubmitResponseResult,
} from "./types";
