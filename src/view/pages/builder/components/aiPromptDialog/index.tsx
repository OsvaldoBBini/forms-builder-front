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
import type { FieldErrors, UseFormRegister } from "react-hook-form";

interface IAiPromptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  register: UseFormRegister<{ formName: string; aiPrompt: string }>;
  errors: FieldErrors<{ formName: string; aiPrompt: string }>;
}

export function AiPromptDialog({
  open,
  onOpenChange,
  register,
  errors,
}: IAiPromptDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Prompt de IA do formulário</DialogTitle>
          <DialogDescription>
            Essas instruções serão usadas nas perguntas que tiverem a análise de IA ativada.
          </DialogDescription>
        </DialogHeader>
        <Field data-invalid={!!errors.aiPrompt}>
          <FieldLabel htmlFor="form-ai-prompt">Instruções de análise</FieldLabel>
          <Textarea
            id="form-ai-prompt"
            className="max-h-60 resize-y overflow-y-auto"
            maxLength={3000}
            {...register("aiPrompt")}
            placeholder="Descreva como a IA deve analisar as respostas selecionadas..."
            aria-invalid={!!errors.aiPrompt}
          />
          {errors.aiPrompt?.message && (
            <FieldError>{errors.aiPrompt.message}</FieldError>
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
