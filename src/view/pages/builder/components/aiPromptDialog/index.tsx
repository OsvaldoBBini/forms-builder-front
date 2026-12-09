import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Controller, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import type { FormData } from "../../hooks/useSaveForm";

interface IAiPromptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  register: UseFormRegister<FormData>;
  control: Control<FormData>;
  errors: FieldErrors<FormData>;
}

export function AiPromptDialog({
  open,
  onOpenChange,
  register,
  control,
  errors,
}: IAiPromptDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Prompt de IA do formulário</DialogTitle>
          <DialogDescription>
            Defina as instruções e escolha se a análise com IA ficará ativada neste formulário.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <Controller
            name="aiPrompt.enabled"
            control={control}
            render={({ field }) => (
              <Checkbox
                id="form-ai-enabled"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
              />
            )}
          />
          <FieldLabel htmlFor="form-ai-enabled">Ativar análise com IA</FieldLabel>
        </div>
        <Field data-invalid={!!errors.aiPrompt?.prompt}>
          <FieldLabel htmlFor="form-ai-prompt">Instruções de análise</FieldLabel>
          <Textarea
            id="form-ai-prompt"
            className="max-h-60 resize-y overflow-y-auto"
            maxLength={3000}
            {...register("aiPrompt.prompt")}
            placeholder="Descreva como a IA deve analisar as respostas selecionadas..."
            aria-invalid={!!errors.aiPrompt?.prompt}
          />
          {errors.aiPrompt?.prompt?.message && (
            <FieldError>{errors.aiPrompt.prompt.message}</FieldError>
          )}
        </Field>
        <DialogFooter>
          <Button type="button" onClick={() => onOpenChange(false)}>
            Concluir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
