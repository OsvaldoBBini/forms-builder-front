import { createColumnHelper } from "@tanstack/react-table"
import type { DataTableFeatures } from "@/components/ui/data-table-features"
import type { ICustomer } from "@/app/services/customersServices/getCustomers"
import { ArrowUpDown, MoreHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import { formatBirthDate, formatCpf, formatPhone } from "@/utils/formatDocuments"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface CustomerColumnActions {
  onEditCustomer: (customer: ICustomer) => void;
  onViewResponses: (customer: ICustomer) => void;
  onDeleteCustomer?: (customer: ICustomer) => void;
}

const customersColumnsHelper = createColumnHelper<DataTableFeatures, ICustomer>()

export function createCustomersColumns({
  onEditCustomer,
  onViewResponses,
  onDeleteCustomer,
}: CustomerColumnActions) {
  return customersColumnsHelper.columns([
  customersColumnsHelper.accessor("fullName", {
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Nome
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
  }),
  customersColumnsHelper.accessor("email", {
    header: "E-mail",
  }),
  customersColumnsHelper.accessor("cpf", {
    header: "Cpf",
    cell: ({ getValue }) => formatCpf(getValue()),
  }),
  customersColumnsHelper.accessor("phoneNumber", {
    header: "Telefone",
    cell: ({ getValue }) => formatPhone(getValue()),
  }),
  customersColumnsHelper.accessor("birthDate", {
    header: "Data de nascimento",
    cell: ({ getValue }) => {
      const birthDate = getValue()
      return birthDate ? formatBirthDate(birthDate) : "—"
    },
  }),
  customersColumnsHelper.display({
    id: "actions",
    cell: ({ row }) => {
      const customer = row.original
 
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEditCustomer(customer)}>
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onViewResponses(customer)}>
              Detalhes
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              className="text-destructive"
              disabled={!onDeleteCustomer}
              onClick={() => onDeleteCustomer?.(customer)}
            >
              Deletar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  }),
])
}
