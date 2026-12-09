import { useFields } from "@/app/hooks/useFields";
import { getFields } from "@/app/services/formsServices/getFields";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";

export interface IFieldOption {
  value: string;
  index: string;
  linkedToAnotherQuestion?: {
    fieldId: string;
  };
}

export interface IFieldAiAnalysis {
  shouldAnalyse: boolean;
}

export type IFieldType = "shortAnswer" | "longAnswer" | "radioSelection" | "checkbox" | "selectField" | "signature";
export type IQuestionFieldType = IFieldType;

export interface IField { 
  label: string; 
  description?: string; 
  fieldType: IFieldType, 
  fieldId: string, 
  options?: IFieldOption[]
  aiAnalysis: IFieldAiAnalysis
}

export interface IAiPrompt {
  prompt: string;
  enabled: boolean;
}

export interface IFormBuilderData {
  fields: IField[];
  aiPrompt: IAiPrompt;
}

function removeLinkedQuestion(field: IField, removedFieldId: string): IField {
  if (!field.options) return field;

  return {
    ...field,
    options: field.options.map(option => {
      if (option.linkedToAnotherQuestion?.fieldId !== removedFieldId) return option;

      const unlinkedOption = { ...option };
      delete unlinkedOption.linkedToAnotherQuestion;
      return unlinkedOption;
    })
  };
}

export function useFormBuilder(companyId: string, formMode: "new" | "edit") {
  const { formId } = useParams<{ formId: string }>();
  const { retrieveField } = useFields();

  const { data: formFields, isFetching: isFetchingFields } = useQuery({
    queryKey: ['getFields', formMode, companyId, formId],
    queryFn: () => getFields(companyId as string, formId as string),
    enabled: formMode === "edit" && Boolean(companyId && formId),
    refetchOnMount: "always"
  });

  const fieldTypes = useMemo<{ value: IQuestionFieldType; label: string }[]>(() => [
    {value: "shortAnswer", label: "Resposta curta"},
    {value: "longAnswer", label: "Resposta longa"},
    {value: "radioSelection", label: "Seleção única"},
    {value: "checkbox", label: "Múltipla escolha"},
    {value: "selectField", label: "Campo de seleção"},
    {value: "signature", label: "Assinatura"}
  ], []);
  
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);

  const handleSaveDialogOpen = useCallback(() => {
    setSaveDialogOpen(prevState => !prevState)
  }, []);

  const [fields, setFields] = useState<IField[]>([]);
  const [aiPrompt, setAiPrompt] = useState<IAiPrompt>({ prompt: "", enabled: false });
  const [selectedField, setSelectedField] = useState<IField | null>(null);
  const [fieldToBuild, setFieldToBuild] = useState<IQuestionFieldType | null>(null);

  useEffect(() => {
    if (formMode === "new") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFields([]);
      setAiPrompt({ prompt: "", enabled: false });
    } else if (formFields) {
      setFields(formFields.fields.map((field) => ({
        ...field,
        aiAnalysis: {
          shouldAnalyse: field.aiAnalysis?.shouldAnalyse ?? false
        }
      })));
      setAiPrompt(formFields.aiPrompt);
    }
  }, [formMode, formFields, setFields])

  const handleAddField = useCallback((field: IField) => {
      setFields([...fields, field]);
    }, [fields]);
  
  const handleEditField = (fields: IField) => setSelectedField(fields);
  const handleEmptySelection = useCallback(() => setSelectedField(null), []);
  const handleRemoveField = (id: string) => {
    setFields(prevState =>
      prevState
        .filter(field => field.fieldId !== id)
        .map(field => removeLinkedQuestion(field, id))
    );
    setSelectedField(prevState =>
      prevState && prevState.fieldId !== id
        ? removeLinkedQuestion(prevState, id)
        : null
    );
  };

  const fieldTypesWithOptions = useMemo<IQuestionFieldType[]>(() => ["radioSelection", "checkbox", "selectField"], []);

  const handleUpdate = useCallback((id: string, newFields: Partial<IField>) => {
    const updateField = (field: IField): IField => {
      const updatedField = { ...field, ...newFields };
      if (
        newFields.fieldType && !fieldTypesWithOptions.includes(newFields.fieldType)
      ) {
        delete updatedField.options;
      }
      return updatedField;
    };

    setFields((prevState) =>
      prevState.map((field) =>
        field.fieldId === id ? updateField(field) : field
      )
    );

    setSelectedField((prevState) =>
      prevState && prevState.fieldId === id
        ? updateField(prevState)
        : prevState
    );
  }, [fieldTypesWithOptions]);

  const handleMenuSelection = useCallback((fieldType: IQuestionFieldType | null) => {
    setFieldToBuild(fieldType);
  }, []);
  
  return {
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
  }
}
