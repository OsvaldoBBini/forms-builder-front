import z from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { triggerToast } from "@/utils/toaster"
import type { INewCustomer } from "@/app/services/customersServices/createCustomers"
import { customersServices } from "@/app/services/customersServices"
import type { ICustomer } from "@/app/services/customersServices/getCustomers"
import { useEffect } from "react"
import type { IUpdateCustomer } from "@/app/services/customersServices/updateCustomers"
import { formatBirthDate, onlyDigits } from "@/utils/formatDocuments"

interface CompanyDialogInterface {
  companyId: string;
  customer?: ICustomer;
  onDialogStatus: () => void;
  onEmptyCustomer: () => void;
}

const birthDateSchema = z.string()
  .regex(/^\d{2}\/\d{2}\/\d{4}$/, "Informe a data no formato dd/mm/aaaa")
  .refine((value) => {
    const [day, month, year] = value.split("/").map(Number)
    const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
    const daysInMonth = [
      31, isLeapYear ? 29 : 28, 31, 30, 31, 30,
      31, 31, 30, 31, 30, 31
    ][month - 1]

    return year > 0 && day > 0 && day <= (daysInMonth ?? 0)
  }, "Informe uma data de nascimento válida")

const customerSchema = z.object({
  fullName: z.string()
    .min(1, 'O nome completo deve ter pelo menos uma letra')
    .max(100, 'O nome completo deve ter no máximo 100 letras'),
  email: z.email('Formato de email inválido').or(z.literal('')),
  cpf: z.string().regex(/^\d{3}\.?\d{3}\.?\d{3}\-?\d{2}$/, 'Formato de CPF inválido'),
  phoneNumber: z.string().regex(/^(?:\(?([1-9]{2})\)?\s?)?(?:((?:9\d|[2-9])\d{3})\-?(\d{4}))$/, 'Formato de número de telefone inválido'),
  birthDate: birthDateSchema.or(z.literal(""))
})

const createCustomerSchema = customerSchema.extend({
  birthDate: birthDateSchema
});

type FormData = z.infer<typeof customerSchema>

const defaultValues = {
  fullName: "",
  email: "",
  cpf: "",
  phoneNumber: "",
  birthDate: ""
}

export function useCustomersDialog({ 
  companyId,
  customer,
  onDialogStatus,
  onEmptyCustomer
}: CompanyDialogInterface) {

  const queryClient = useQueryClient();
  
  const { 
    handleSubmit: hookFormSubmit, register, control, reset, formState: { errors } 
  } = useForm<FormData>({
    resolver: zodResolver(customer ? customerSchema : createCustomerSchema),
    defaultValues: defaultValues
  });

  useEffect(() => {
    reset({
      fullName: customer?.fullName ?? "",
      email: customer?.email ?? "",
      cpf: customer?.cpf ?? "",
      phoneNumber: customer?.phoneNumber ?? "",
      birthDate: customer?.birthDate ?? ""
    })
  }, [customer, reset])

  const { mutateAsync: createCustomer, isPending: isCreating } = useMutation({
    mutationKey: ["createCustomer"],
    mutationFn: async (data: INewCustomer) => { return customersServices.createCustomers(companyId, { ...data }) }
  });

  const { mutateAsync: updateCustomer, isPending: isUpdating } = useMutation({
    mutationKey: ["updateCustomer"],
    mutationFn: async (data: IUpdateCustomer) => { return customersServices.updateCustomers(companyId, { ...data }) }
  });

  const handleSubmit = hookFormSubmit(async (data: FormData) => {
    const normalizedData = {
      ...data,
      cpf: onlyDigits(data.cpf),
      phoneNumber: onlyDigits(data.phoneNumber),
      birthDate: formatBirthDate(data.birthDate),
    }

    try {
      if (customer) {
        await updateCustomer({ ...normalizedData, customerId: customer.customerId });
        return triggerToast({
          toastType: "success",
          toastMessage: "Cliente atualizado com sucesso"
        }) 
      }
      
      await createCustomer(normalizedData);
      return triggerToast({
        toastType: "success",
        toastMessage: "Cliente cadastrado com sucesso"
      }) 
    }
    catch {
      return triggerToast({
        toastType: "error",
        toastMessage: "Erro ao cadastrar seu cliente. Tente novamente mais tarde"
      })
    } finally {
      reset(defaultValues)
      onDialogStatus();
      onEmptyCustomer();
      await queryClient.invalidateQueries({queryKey: ['getCustomers']});
    }
  });

  const handleClose = () => {
    reset(defaultValues)
    onDialogStatus() 
    onEmptyCustomer()
  };

  const isPending = isCreating || isUpdating;

  return {
    handleSubmit,
    register,
    control,
    errors,
    handleClose,
    open,
    isPending,
  }
}
