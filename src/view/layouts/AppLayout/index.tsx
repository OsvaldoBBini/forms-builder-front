import { Outlet } from 'react-router-dom';
import { SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider } from "@/components/ui/sidebar"
import {
  Sidebar,
  SidebarTrigger,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { CompanySwitcher } from './components/companySwitcher';
import { CompanyDialog } from './components/companyDialog';
import { UserSession } from './components/userSession';
import { InitialLoader } from '@/components/loaders/initialLoader';
import { BookUser, Form, Plus } from 'lucide-react';
import { useAppLayout } from './useAppLayout';
import { useNavigateTo } from '@/hooks/useNavigateTo';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { NewAnswerDialog } from '@/view/pages/home/components/newAnswerDialog';

export function AppLayout() {

  const {
    modalShouldOpen,
    handleModalShouldOpen,
    userData,
    isLoading,
    companies,
    isCompaniesError,
    refetchCompanies,
  } = useAppLayout();

  const { handleNavigateTo } = useNavigateTo();
  const [isNewAnswerOpen, setIsNewAnswerOpen] = useState(false);

  return (
    <div className="overflow-x-hidden">
      { isLoading &&
        <div className="flex justify-center w-lvw h-lvh">
          <InitialLoader/>
        </div>
      }
      { !isLoading && isCompaniesError &&
        <div className="flex min-h-lvh flex-col items-center justify-center gap-4" role="alert">
          <p>Não foi possível carregar as empresas.</p>
          <Button onClick={() => { void refetchCompanies(); }}>
            Tentar novamente
          </Button>
        </div>
      }
      {
        !isLoading && !isCompaniesError &&
        <>
          <SidebarProvider>
            <Sidebar collapsible="icon">
              <SidebarHeader>
                {companies &&  <CompanySwitcher companies={companies}/>}
              </SidebarHeader>
              <SidebarRail />
              <SidebarContent>
                <SidebarGroup>
                  <SidebarGroupContent className="flex flex-col gap-2">
                    <SidebarMenu>
                      <SidebarMenuItem>
                        <SidebarMenuButton
                          onClick={() => setIsNewAnswerOpen(true)}
                          tooltip="Nova resposta"
                        >
                          <Plus />
                          <span>Nova resposta</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                        <SidebarMenuButton onClick={() => handleNavigateTo('/customers')}>
                          <BookUser />
                          <span>Clientes</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                        <SidebarMenuButton onClick={() => handleNavigateTo('/forms-manager')}>
                          <Form />
                          <span>Formulários</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              </SidebarContent>
              <SidebarFooter>
                { userData && <UserSession userData={userData}/> }
              </SidebarFooter>
            </Sidebar>
              { 
                companies && companies.length > 0 && 
                <SidebarInset className="min-w-0">
                  <div className='p-1'>
                    <SidebarTrigger/>
                  </div>  
                  <div className="flex w-full min-w-0 justify-center">
                    <div className="w-[90%] min-w-0 max-w-full">
                      <Outlet/>
                    </div>
                  </div>
                </SidebarInset>
              }
          </SidebarProvider>

          <CompanyDialog 
            open={modalShouldOpen}
            onDialogStatus={handleModalShouldOpen}
            title='Cadastre sua empresa' 
            description='Para avançar é necessário cadastrar a sua primeira empresa'
            companyToUpdate={null}
          />
          {isNewAnswerOpen && (
            <NewAnswerDialog
              open={isNewAnswerOpen}
              onClose={() => setIsNewAnswerOpen(false)}
            />
          )}
        </>
      }
    </div>
  );
}
