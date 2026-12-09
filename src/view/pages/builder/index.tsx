import { OptionsMenu } from "./components/optionsMenu";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Pencil, Trash } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { FormSaveDialog } from "./components/saveDialog";
import { useSaveForm } from "./hooks/useSaveForm";
import { FieldCard } from "./components/fieldCard";
import { useCallback, useState } from "react";
import { useFormBuilder } from "./hooks/useFormBuilder";
import { useCompany } from "@/app/hooks/useCompany";
import { InitialLoader } from "@/components/loaders/initialLoader";
import { FormNameEditor } from "./components/formNameEditor";
import { AiPromptDialog } from "./components/aiPromptDialog";
import type { IQuestionFieldType } from "./hooks/useFormBuilder";

export function Builder() {

  const companyId = useCompany((state) => state.companyId);
  const formMode = window.location.href.includes("new") ? "new" : "edit"; 
  const [isPromptEditorOpen, setIsPromptEditorOpen] = useState(false);
  const [newFieldCardKey, setNewFieldCardKey] = useState(() => crypto.randomUUID());

  const {
      fieldTypes,
      fields,
      aiPrompt,
      selectedField,
      fieldToBuild,
      saveDialogOpen,
      handleAddField,
      handleEditField,
      handleEmptySelection,
      handleRemoveField,
      handleUpdate,
      handleMenuSelection,
      handleSaveDialogOpen,
      retrieveField,
      formId,
      isFetchingFields
    } = useFormBuilder(companyId as string, formMode);

  const handleFieldMenuSelection = useCallback((fieldType: IQuestionFieldType | null) => {
    if (fieldType) {
      setNewFieldCardKey(crypto.randomUUID());
    }
    handleMenuSelection(fieldType);
  }, [handleMenuSelection]);

  const { 
    register, 
    control,
    errors, 
    handleSubmit, 
    isCreating, 
    handleUpdateFields, 
    isUpdatingFields 
  } = useSaveForm({ formId: formId, fields: fields, aiPrompt, companyId: companyId || "" });

  const renderFieldCard = useCallback((fieldType: IQuestionFieldType) => {
    return (
        <FieldCard
          key={selectedField?.fieldId ?? newFieldCardKey}
          fieldType={fieldType} 
          fieldTypes={fieldTypes}
          questions={fields}
          selectedField={selectedField ? selectedField : null}
          onAddField={handleAddField} 
          onMenuSelection={handleFieldMenuSelection}
          onEmptySelection={handleEmptySelection}
          onUpdate={handleUpdate}
        /> 
      )
    }, 
    [
      fieldTypes, 
      fields, 
      selectedField, 
      handleAddField, 
      handleFieldMenuSelection, 
      handleEmptySelection, 
      handleUpdate,
      newFieldCardKey
    ]
  );
    
  return (
    <div className="relative flex min-h-[calc(96dvh-3rem)] flex-col">

      {isFetchingFields && <InitialLoader customText="Carregando campos do formulário..." />}
      {!isFetchingFields &&
        <section className="flex flex-col gap-y-4">
          {formMode === "edit" && formId && companyId && (
            <FormNameEditor companyId={companyId} formId={formId} />
          )}
          <div className="flex flex-col gap-y-4">  
            {
              fields.map(( field ) => {
                if (selectedField && selectedField.fieldId === field.fieldId) 
                  return renderFieldCard(field.fieldType);
                else {
                  const FieldComponent = retrieveField(field.fieldType) as React.ElementType;
                  return (
                    <Card className="w-full gap-0 py-0" key={field.fieldId}>
                      <CardContent className="m-4">
                        <FieldComponent {...field} />
                      </CardContent>
                      <Separator className="w-full" />
                      <CardFooter className="flex justify-end pt-2 pb-2 gap-x-2">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" onClick={() => handleEditField(field)}>
                              <Pencil />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Editar</p>
                          </TooltipContent>
                        </Tooltip>
    
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="destructive" onClick={() => handleRemoveField(field.fieldId)}>
                              <Trash />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Excluir</p>
                          </TooltipContent>
                        </Tooltip>
                      </CardFooter>
                    </Card>
                  );}
              })
            }
          </div> 
          { fieldToBuild && renderFieldCard(fieldToBuild) } 
        </section>
      }

      <footer className="mt-auto flex justify-center py-4">
        <OptionsMenu 
          onMenuSelection={handleFieldMenuSelection} 
          handleSaveDialogOpen={handleSaveDialogOpen}
          handleUpdateFields={handleUpdateFields}
          handlePromptSelection={() => setIsPromptEditorOpen(true)}
          isUpdatingFields={isUpdatingFields}
        />
      </footer>

      <AiPromptDialog
        open={isPromptEditorOpen}
        onOpenChange={setIsPromptEditorOpen}
        register={register}
        control={control}
        errors={errors}
      />

      <FormSaveDialog  
        open={saveDialogOpen} 
        onDialogStatus={handleSaveDialogOpen}
        onSaveForm={handleSubmit}
        register={register}
        errors={errors}
        isPending={isCreating}
      />
    
    </div>
  );
}
