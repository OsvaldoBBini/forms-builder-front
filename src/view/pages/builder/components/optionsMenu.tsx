import { 
  CirclePlus,  
  SquareCheck, 
  TextAlignJustify, 
  CircleCheck,
  ListIndentIncrease,
  TextAlignStart,
  PenLine,
  Save,
  Trash,
  CircleArrowLeft,
  Sparkles} from "lucide-react"
import { 
  Menubar, 
  MenubarContent, 
  MenubarGroup, 
  MenubarItem, 
  MenubarMenu, 
  MenubarSeparator, 
  MenubarTrigger 
} from "@/components/ui/menubar";
import { Spinner } from "@/components/ui/spinner";
import { useNavigateTo } from "@/hooks/useNavigateTo";
import type { IQuestionFieldType } from "../hooks/useFormBuilder";

interface IOptionsMenu {
  onMenuSelection: (fieldType: IQuestionFieldType) => void;
  handleSaveDialogOpen: () => void;
  handleUpdateFields: () => void;
  handlePromptSelection: () => void;
  isUpdatingFields: boolean
}

export function OptionsMenu({ 
  onMenuSelection,
  handleSaveDialogOpen,
  handleUpdateFields,
  handlePromptSelection,
  isUpdatingFields
}: IOptionsMenu) {

  const { handleNavigateTo } = useNavigateTo();
  const url = window.location.href;

  const handleCancelFromCreation = () => {
    handleNavigateTo('/forms-manager')
  }
  const newMode = url.includes("new")

  const handleSaveForm = () => newMode ? handleSaveDialogOpen() : handleUpdateFields();
  const isPending = newMode ? false : isUpdatingFields;

  return (
    <div className="flex gap-4">
      <Menubar className="py-5">
        <MenubarMenu>
          <MenubarTrigger className="flex gap-2" onClick={handleSaveForm}>
            <Save />
            Salvar
            {isPending && <Spinner data-icon="inline-start"/>}
          </MenubarTrigger>
        </MenubarMenu>

        <MenubarMenu>
          <MenubarTrigger className="flex gap-2" onClick={handlePromptSelection}>
            <Sparkles />
            Instruções
          </MenubarTrigger>
        </MenubarMenu>

        <MenubarMenu>
          <MenubarTrigger className="flex gap-2">
            <CirclePlus/>
            Adicionar Campo
          </MenubarTrigger>
          <MenubarContent align="center" className="w-full">
            <MenubarGroup>
              <MenubarItem onClick={() => onMenuSelection("shortAnswer")}>
                <TextAlignStart/>
                Resposta Curta
              </MenubarItem>
              <MenubarItem onClick={() => onMenuSelection("longAnswer")}>
                <TextAlignJustify/>
                Resposta Longa
              </MenubarItem>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarGroup>
              <MenubarItem onClick={() => onMenuSelection("radioSelection")}>
                <CircleCheck/>
                Seleção Única
              </MenubarItem>
              <MenubarItem onClick={() => onMenuSelection("checkbox")}>
                <SquareCheck/>
                Multipla Escolha
              </MenubarItem>
              <MenubarItem onClick={() => onMenuSelection("selectField")}>
                <ListIndentIncrease/>
                Lista Suspensa
              </MenubarItem>
              <MenubarItem onClick={() => onMenuSelection("signature")}>
                <PenLine />
                Assinatura
              </MenubarItem>
            </MenubarGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>

      <Menubar className="py-5">
        <MenubarMenu>
          <MenubarTrigger className={`flex gap-2 ${newMode && "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40"}`} onClick={handleCancelFromCreation}>
            {newMode ? 
            <>
              <Trash />
              Cancelar 
            </> : 
            <>
              <CircleArrowLeft />
              Voltar
            </>}
          </MenubarTrigger>
        </MenubarMenu>
      </Menubar>
    </div>
  )
}
