import { EmptyCustomers } from "./components/emptyCustomers";
import { useCallback, useState } from "react";
import { InitialLoader } from "@/components/loaders/initialLoader";
import { CustomersTable } from "./components/customersTable";
import { type ICustomer } from "@/app/services/customersServices/getCustomers";
import { useCompany } from "@/app/hooks/useCompany";
import { CustomersDialog } from "./components/customersDialog";
import { useCostumers } from "@/hooks/useCostumers";
import { Header } from "@/components/header";
import { useNavigateTo } from "@/hooks/useNavigateTo";


export function Customers () {

  const companyId = useCompany((state) => state.companyId);
  const { handleNavigateTo } = useNavigateTo();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [selectedCustomer, setSelectedCustomer] = useState<undefined | ICustomer>(undefined);

  const { customersData, isLoadingCustomersInfo } = useCostumers(companyId as string);
  const isLoading = isLoadingCustomersInfo;

  const handleCleanSelectedCustomer = useCallback(
    () => {
      setSelectedCustomer(undefined);
    }, 
  []);

  const handleModalStatus = useCallback(
    () => {
      setIsOpen(prevState => !prevState);
    }, 
  []);

  const handleSelectedCustomer = useCallback(
    (customer: ICustomer | undefined) => {
      setSelectedCustomer(customer);
      handleModalStatus();
    },
  [handleModalStatus]);

  const handleViewResponses = useCallback(
    (customer: ICustomer) => {
      handleNavigateTo(`/customers/${customer.customerId}/responses`);
    },
    [handleNavigateTo],
  );

  return (
    <>
    <Header title="Clientes"/>
    <section className="pt-1">
      { isLoading && <InitialLoader customText="Estamos carregando seus clientes"/>}
      { customersData?.length === 0 && !isLoading && <EmptyCustomers onOpenModal={handleModalStatus}/>}
      { 
        !isLoading && customersData && customersData?.length > 0 &&  
        <CustomersTable 
          handleModalStatus={handleModalStatus}
          handleSelectedCustomer={handleSelectedCustomer} 
          handleViewResponses={handleViewResponses}
          customers={customersData} 
        /> 
      }
      <CustomersDialog
        companyId={companyId as string}
        open={isOpen}
        customer={selectedCustomer}
        onDialogStatus={handleModalStatus}
        onEmptyCustomer={handleCleanSelectedCustomer}
      />
    </section>
    </>
  )
}

