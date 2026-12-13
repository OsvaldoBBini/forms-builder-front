import type { ICustomer } from "@/app/services/customersServices/getCustomers"
import { DataTable } from "@/components/ui/data-table"
import { createCustomersColumns } from "./customersTableColumns"
import { Button } from "@/components/ui/button"

interface CustomersTableProps {
  handleModalStatus: () => void
  customers: ICustomer[],
  handleSelectedCustomer: (customer: ICustomer) => void
  handleViewResponses: (customer: ICustomer) => void
  handleDeleteCustomer: (customer: ICustomer) => void
}

export function CustomersTable({
  customers,
  handleSelectedCustomer,
  handleViewResponses,
  handleDeleteCustomer,
  handleModalStatus,
}: CustomersTableProps) {
  const columns = createCustomersColumns({
    onEditCustomer: handleSelectedCustomer,
    onViewResponses: handleViewResponses,
    onDeleteCustomer: handleDeleteCustomer,
  });

  return (
    <div className="w-full min-w-0">
      <DataTable columns={columns} data={customers} 
        addData={
          <Button variant="default" onClick={handleModalStatus}>
            Cadastrar cliente
          </Button>
        }
      />
    </div>
  )
}

