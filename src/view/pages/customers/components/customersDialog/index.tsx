import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { XCircleIcon } from "lucide-react"
import { Spinner } from "@/components/ui/spinner"
import type { ICustomer } from "@/app/services/customersServices/getCustomers"
import { useCustomersDialog } from "./useCustomersDialog"
import { Separator } from "@/components/ui/separator"
import { Controller } from "react-hook-form"
import { formatBirthDate, formatCpf, formatPhone, onlyDigits } from "@/utils/formatDocuments"

interface CompanyDialogInterface {
  companyId: string;
  customer?: ICustomer;
  open: boolean;
  onDialogStatus: () => void;
  onEmptyCustomer: () => void;
}

export function CustomersDialog({ 
  companyId,
  customer,
  open,
  onDialogStatus,
  onEmptyCustomer
}: CompanyDialogInterface) {

  const { handleSubmit, register, control, errors, handleClose, isPending } = useCustomersDialog({
    companyId,
    customer,
    onDialogStatus,
    onEmptyCustomer
  })

  return (
    <Dialog open={open}>
      <DialogContent showCloseButton={false} className="min-w-sm p-0">
        <form onSubmit={handleSubmit} className="space-y-4 p-4" id="customer-form">
          <DialogHeader>
            <DialogTitle>{ customer ? "Editar Cliente" : "Cadastrar Cliente" }</DialogTitle>
            <DialogDescription>
              {customer ? "Edite os dados do cliente" : "Insira os dados do cliente"}
            </DialogDescription>
          </DialogHeader>
          
          <FieldGroup>
            <Field data-invalid={!!errors.fullName}>
              <Label 
                htmlFor="fullName">
                  Nome completo
              </Label>
              <Input 
                id="fullName" 
                {...register("fullName")} 
                aria-invalid={!!errors.fullName} 
              />
              {errors.fullName?.message && (
                <FieldError className="text-red-600 flex items-center gap-x-1"> 
                  <XCircleIcon size={10}/>
                  {errors.fullName?.message}
                </FieldError>
              )}
            </Field>
            
            <Field data-invalid={!!errors.email}>
              <Label 
                htmlFor="email">
                  E-mail
              </Label>
              <Input 
                id="email" 
                {...register("email")} 
                placeholder="exemplo@gmail.com"
                aria-invalid={!!errors.email} 
              />
              {errors.email?.message && (
                <FieldError className="text-red-600 flex items-center gap-x-1"> 
                  <XCircleIcon size={10}/>
                  {errors.email?.message}
                </FieldError>
              )}
            </Field>

            <Field data-invalid={!!errors.phoneNumber}>
              <Label 
                htmlFor="phoneNumber">
                  Número de telefone
              </Label>
              <Controller
                control={control}
                name="phoneNumber"
                render={({ field }) => (
                  <Input
                    id="phoneNumber"
                    name={field.name}
                    ref={field.ref}
                    onBlur={field.onBlur}
                    value={formatPhone(field.value)}
                    onChange={(event) => field.onChange(onlyDigits(event.target.value).slice(0, 11))}
                    placeholder="(99) 99999-9999"
                    aria-invalid={!!errors.phoneNumber}
                  />
                )}
              />
              {errors.phoneNumber?.message && (
                <FieldError className="text-red-600 flex items-center gap-x-1"> 
                  <XCircleIcon size={10}/>
                  {errors.phoneNumber?.message}
                </FieldError>
              )}
            </Field>

            <Field data-invalid={!!errors.cpf}>
              <Label 
                htmlFor="cpf">
                  CPF
              </Label>
              <Controller
                control={control}
                name="cpf"
                render={({ field }) => (
                  <Input
                    id="cpf"
                    name={field.name}
                    ref={field.ref}
                    onBlur={field.onBlur}
                    value={formatCpf(field.value)}
                    onChange={(event) => field.onChange(onlyDigits(event.target.value).slice(0, 11))}
                    aria-invalid={!!errors.cpf}
                    placeholder="000.000.000-00"
                  />
                )}
              />
              {errors.cpf?.message && (
                <FieldError className="text-red-600 flex items-center gap-x-1"> 
                  <XCircleIcon size={10}/>
                  {errors.cpf?.message}
                </FieldError>
              )}
            </Field>

            {!customer && (
              <Field data-invalid={!!errors.birthDate}>
                <Label htmlFor="birthDate">Data de nascimento</Label>
                <Controller
                  control={control}
                  name="birthDate"
                  render={({ field }) => (
                    <Input
                      id="birthDate"
                      name={field.name}
                      ref={field.ref}
                      onBlur={field.onBlur}
                      value={formatBirthDate(field.value)}
                      onChange={(event) => field.onChange(formatBirthDate(event.target.value))}
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="dd/mm/aaaa"
                      aria-invalid={!!errors.birthDate}
                      required
                    />
                  )}
                />
                {errors.birthDate?.message && (
                  <FieldError className="text-red-600 flex items-center gap-x-1">
                    <XCircleIcon size={10} />
                    {errors.birthDate.message}
                  </FieldError>
                )}
              </Field>
            )}
            
          </FieldGroup>
        </form>
        <Separator/>
        <DialogFooter className="p-2">
          <Button onClick={(e) => {
            e.preventDefault();
            handleClose()
          }} 
          variant="destructive">Cancelar</Button>
          <Button type="submit" form="customer-form" disabled={isPending}>
            {isPending && <Spinner data-icon="inline-start"/>}
            {customer ? "Atualizar" : "Cadastrar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
