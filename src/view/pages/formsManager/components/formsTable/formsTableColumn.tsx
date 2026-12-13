import { createColumnHelper } from "@tanstack/react-table"
import type { DataTableFeatures } from "@/components/ui/data-table-features"
import { ArrowUpDown, MoreHorizontal } from "lucide-react"
import { Spinner } from "@/components/ui/spinner"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export interface IForms {
  formId: string;
  formName: string;
  createdAt: string;
}

interface FormsTableMeta {
  onEditForm?: (form: IForms) => void;
  onDeleteForm?: (formId: string) => void;
  deletingFormId?: string;
}

const customersColumnsHelper = createColumnHelper<DataTableFeatures, IForms>()

export const columns = customersColumnsHelper.columns([
  customersColumnsHelper.accessor("formName", {
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Nome do formulário
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
  }),
  customersColumnsHelper.accessor("createdAt", {
    header: "Criado em",
  }),
  customersColumnsHelper.display({
    id: "actions",
    cell: ({row, table}) => {
      const form = row.original
      const meta = table.options.meta as FormsTableMeta | undefined;
      const isDeleting = meta?.deletingFormId === form.formId

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => meta?.onEditForm?.(form)}>
              Editar
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              className="text-destructive"
              disabled={isDeleting}
              onSelect={(event) => {
                if (isDeleting) {
                  event.preventDefault();
                  return;
                }
                meta?.onDeleteForm?.(form.formId);
                event.preventDefault();
              }}
            >
              {isDeleting && <Spinner />}
              {isDeleting ? "Deletando..." : "Deletar"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  }),
])
