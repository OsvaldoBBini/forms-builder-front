import { createColumnHelper } from "@tanstack/react-table";
import type { DataTableFeatures } from "@/components/ui/data-table-features";
import type { IResponseSummary } from "@/app/services/formResponsesServices";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ArrowUpDown, Download, Eye, MoreHorizontal } from "lucide-react";
import { formatDate } from "@/utils/formatDate";

export interface IResponseTableRow extends IResponseSummary {
  formName: string;
}

interface ResponseTableActions {
  onView: (response: IResponseTableRow) => void;
  onDownload: (response: IResponseTableRow) => void;
  downloadingResponseId: string | null;
}

const responseColumnHelper = createColumnHelper<DataTableFeatures, IResponseTableRow>();

function formatSignedAt(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : formatDate(date);
}

export function createResponseTableColumns({
  onView,
  onDownload,
  downloadingResponseId,
}: ResponseTableActions) {
  return responseColumnHelper.columns([
    responseColumnHelper.accessor("formName", {
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Formulário
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    }),
    responseColumnHelper.accessor("signedAt", {
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Data da resposta
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ getValue }) => formatSignedAt(getValue()),
    }),
    responseColumnHelper.display({
      id: "actions",
      cell: ({ row }) => {
        const response = row.original;
        const isDownloading = downloadingResponseId === response.responseId;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0" aria-label="Ações da resposta">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(response)}>
                <Eye />
                Visualizar
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={downloadingResponseId !== null}
                onClick={() => onDownload(response)}
              >
                <Download />
                {isDownloading ? "Baixando..." : "Download"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    }),
  ]);
}
