import { InitialLoader } from "@/components/loaders/initialLoader";
import { EmptyForms } from "./components/emptyForms";
import { FormsTable } from "./components/formsTable";
import { useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCompany } from "@/app/hooks/useCompany";
import { type IForm } from "@/app/services/formsServices/getForms";
import { formsServices } from "@/app/services/formsServices";
import { useNavigateTo } from "@/hooks/useNavigateTo";
import { useForms } from "@/hooks/useForms";
import { Header } from "@/components/header";
import { triggerToast } from "@/utils/toaster";

export function FormsManager () {

  const { handleNavigateTo } = useNavigateTo();

  const companyId = useCompany((state) => state.companyId);

  const { formsData, isLoadingFormsInfo } = useForms(companyId as string);
  const queryClient = useQueryClient();
  const { mutate: deleteForm, isPending, variables: deletingFormId } = useMutation({
    mutationFn: (formId: string) => formsServices.deleteForm(companyId as string, formId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["getForms", companyId] });
      triggerToast({ toastType: "success", toastMessage: "Formulário excluído com sucesso" });
    },
    onError: () => {
      triggerToast({ toastType: "error", toastMessage: "Erro ao excluir o formulário. Tente novamente mais tarde" });
    },
  });
  
  const handleNewForm = useCallback(() => {
    handleNavigateTo(`/forms-manager/builder/new`)
  }, [handleNavigateTo])
  
  const handleEditForm = useCallback((form: IForm) => {
    handleNavigateTo(`/forms-manager/builder/edit/${form.formId}`)
  }, [handleNavigateTo])

  const isLoading = isLoadingFormsInfo;

  return (
    <>
      <Header title="Formulários"/>
      <section className="pt-1">
        { isLoading && <InitialLoader customText="Estamos carregando seus formulários"/>}
        { formsData?.length === 0 && !isLoading && <EmptyForms onOpenModal={handleNewForm}/>}
        { 
          formsData && formsData?.length > 0 && !isLoading && 
          <FormsTable 
            forms={formsData}
            onOpenModal={handleNewForm}
            onEditForm={handleEditForm}
            onDeleteForm={deleteForm}
            deletingFormId={isPending ? deletingFormId : undefined}
          /> 
        }
      </section>
    </>
  )
}
