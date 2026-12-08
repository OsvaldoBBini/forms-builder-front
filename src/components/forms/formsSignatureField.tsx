import { useRef, useState } from "react";
import SignatureCanvas from "react-signature-canvas";
import { Controller, type Control } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel, FieldSet } from "@/components/ui/field";
import type { FormValues } from "./type";

export const DEFAULT_SIGNATURE_FIELD_LABEL = "Assinatura";
export const DEFAULT_SIGNATURE_CONSENT_LABEL =
  "Declaro que li e concordo com as informações acima.";

interface IFormsSignatureField {
  control?: Control<FormValues>;
  name?: `answers.${string}`;
  disabled?: boolean;
}

interface SignatureAnswer {
  signature: string;
  consent: boolean;
}

export function FormsSignatureField({
  control,
  name,
  disabled = false,
}: IFormsSignatureField) {
  const signatureRef = useRef<SignatureCanvas | null>(null);
  const [previewConsent, setPreviewConsent] = useState(false);

  const renderSignature = (
    answer: SignatureAnswer,
    onChange: (value: SignatureAnswer) => void,
    error?: string,
  ) => (
    <FieldSet>
      <Field orientation="horizontal">
        <Checkbox
          id={`signature-consent-${name?.replace(/\W/g, "-") ?? "preview"}`}
          checked={answer.consent}
          onCheckedChange={(checked) =>
            onChange({ ...answer, consent: checked === true })
          }
          disabled={disabled}
        />
        <FieldLabel
          htmlFor={`signature-consent-${name?.replace(/\W/g, "-") ?? "preview"}`}
          className="font-normal"
        >
          {DEFAULT_SIGNATURE_CONSENT_LABEL}
        </FieldLabel>
      </Field>

      <Field>
        <div className="overflow-hidden rounded-md border bg-background">
          <SignatureCanvas
            ref={signatureRef}
            onEnd={() =>
              onChange({
                ...answer,
                signature:
                  signatureRef.current?.getCanvas().toDataURL("image/png") ??
                  "",
              })
            }
            canvasProps={{
              width: 900,
              height: 180,
              className: `h-40 w-full touch-none ${
                disabled ? "pointer-events-none opacity-60" : ""
              }`,
              "aria-label": "Área para desenhar assinatura",
            }}
          />
        </div>
        <div className="flex justify-end">
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={disabled}
            onClick={() => {
              signatureRef.current?.clear();
              onChange({ ...answer, signature: "" });
            }}
          >
            Limpar assinatura
          </Button>
        </div>
      </Field>
      {error && <FieldError>{error}</FieldError>}
    </FieldSet>
  );

  if (!name || !control) {
    return renderSignature(
      { signature: "", consent: previewConsent },
      (answer) => setPreviewConsent(answer.consent),
    );
  }

  return (
    <Controller
      name={name}
      control={control}
      rules={{
        validate: (value) => {
          if (disabled) return true;
          if (
            !value ||
            typeof value !== "object" ||
            Array.isArray(value) ||
            !("signature" in value) ||
            !value.signature
          ) {
            return "A assinatura é obrigatória.";
          }
          return value.consent || "É necessário concordar para continuar.";
        },
      }}
      render={({ field, fieldState }) => {
        const answer =
          field.value &&
          typeof field.value === "object" &&
          !Array.isArray(field.value) &&
          "signature" in field.value
            ? field.value
            : { signature: "", consent: false };

        return renderSignature(answer, field.onChange, fieldState.error?.message);
      }}
    />
  );
}
