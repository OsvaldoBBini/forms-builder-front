import { triggerToast } from "@/utils/toaster";
import { zodResolver } from "@hookform/resolvers/zod";

import z from "zod";
import type { IField } from "./useFormBuilder";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import type { IForm } from "@/app/services/formsServices/createForms";
import { formsServices } from "@/app/services/formsServices";
import type { IFields } from "@/app/services/formsServices/updateFields";
import { useCallback, useEffect } from "react";
import {
  FORM_NAME_MAX_LENGTH,
  FORM_NAME_MIN_LENGTH,
} from "@/utils/formNameValidation";

const questionFieldSchema = z.object({
  label: z.string(),
  description: z.string().optional(),
  fieldType: z.enum([
    "shortAnswer",
    "longAnswer",
    "radioSelection",
    "checkbox",
    "selectField",
    "signature",
  ]),
  fieldId: z.string(),
  options: z.array(
    z.object({
      value: z.string(),
      index: z.string(),
      linkedToAnotherQuestion: z
        .object({ fieldId: z.string() })
        .optional(),
    })
  ).optional(),
  aiAnalysis: z.object({
    shouldAnalyse: z.boolean(),
  }),
});

export const formSchema = z.object({
  formName: z.string()
    .trim()
    .min(FORM_NAME_MIN_LENGTH, `O nome do formulário deve ter pelo menos ${FORM_NAME_MIN_LENGTH} caracteres`)
    .max(FORM_NAME_MAX_LENGTH, `O nome do formulário deve ter no máximo ${FORM_NAME_MAX_LENGTH} caracteres`),
  aiPrompt: z.object({
    prompt: z.string().max(3000, "O prompt deve ter no máximo 3000 caracteres"),
    enabled: z.boolean(),
  }),
  fields: z.array(questionFieldSchema),
});

const schema = formSchema.pick({ formName: true, aiPrompt: true });

export type FormData = z.infer<typeof schema>

const defaultValues = {
  formName: "",
  aiPrompt: { prompt: "", enabled: false },
}

interface IUseSaveFormProps {
  formId?: string;
  fields: IField[];
  aiPrompt: FormData["aiPrompt"];
  companyId: string;
}

export function useSaveForm({ formId, fields, aiPrompt, companyId }: IUseSaveFormProps) {

  const { handleSubmit: hookFormSubmit, register, control, reset, setValue, getValues, trigger, formState: { errors } } = useForm<FormData>({
      resolver: zodResolver(schema),
      defaultValues: defaultValues
  });

  useEffect(() => {
    setValue("aiPrompt", aiPrompt);
  }, [aiPrompt, setValue]);

  const { mutateAsync: createForm, isPending: isCreating } = useMutation({
    mutationKey: ["createForm"],
    mutationFn: async (data: IForm) => { return formsServices.createForms(companyId, data) }
  });

  const { mutateAsync: updateFields, isPending: isUpdatingFields } = useMutation({
    mutationKey: ["updateFields"],
    mutationFn: async (data: IFields) => { return formsServices.updateFields(companyId, data) }
  });

  const handleUpdateFields = useCallback(async () => {
    if (!formId) return;

    if (!(await trigger("aiPrompt"))) {
      triggerToast({
        toastType: "error",
        toastMessage: "O prompt deve ter no máximo 3000 caracteres",
        toastProps: { position: "top-center" }
      });
      return;
    }

    const validatedFields = formSchema.shape.fields.safeParse(fields);
    if (!validatedFields.success) {
      triggerToast({
        toastType: "error",
        toastMessage: "Não foi possível validar os campos do formulário",
        toastProps: { position: "top-center" }
      });
      return;
    }

    try {
      await updateFields({ formId, fields: validatedFields.data, aiPrompt: getValues("aiPrompt") });
      triggerToast({
        toastType: "success",
        toastMessage: "Campos atualizados com sucesso",
        toastProps: { position: "top-center" }
      });
    } catch {
      triggerToast({
        toastType: "error",
        toastMessage: "Erro ao atualizar os campos. Tente novamente mais tarde",
        toastProps: { position: "top-center" }
      });
    }
  }, [fields, formId, getValues, trigger, updateFields]);

  const handleSubmit = hookFormSubmit(async (data: FormData) => {
    try {
      const validatedForm = formSchema.safeParse({
        formName: data.formName,
        aiPrompt: data.aiPrompt,
        fields,
      });

      if (!validatedForm.success) {
        triggerToast({
          toastType: "error",
          toastMessage: "Não foi possível validar os dados do formulário",
        });
        return;
      }

      await createForm(validatedForm.data);

      triggerToast({
        toastType: "success",
        toastMessage: "Formulário salvo com sucesso"
      });

      reset(defaultValues);
    } catch {
      triggerToast({
        toastType: "error",
        toastMessage: "Erro ao salvar seu formulário. Tente novamente mais tarde"
      });

      throw new Error("Failed to save form");
    }
  });

  return {
    register, control, errors, handleSubmit, isCreating, handleUpdateFields, isUpdatingFields
  }
  
}
