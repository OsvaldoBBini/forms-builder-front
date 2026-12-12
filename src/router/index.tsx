import { AuthLayout } from '@/view/layouts/AuthLayout'
import {Routes, Route, BrowserRouter, Navigate } from 'react-router-dom'
import { AuthGuard } from './authGuard'
import { SignIn } from '@/view/pages/signIn'
import { SignUp } from '@/view/pages/signUp'
import { AnimatePresence } from "motion/react"
import { ConfirmationAccount } from '@/view/pages/confirmationAccount'
import { ForgotPassword } from '@/view/pages/forgotPassword'
import { NewPassword } from '@/view/pages/newPassword'
import { AppLayout } from '@/view/layouts/AppLayout'
import { Customers } from '@/view/pages/customers'
import { FormsManager } from '@/view/pages/formsManager'
import { Builder } from '@/view/pages/builder'
import { Answer } from '@/view/pages/answer'
import { CustomerResponses } from '@/view/pages/customerResponses'

export function Router() {

  return(
    <BrowserRouter>
      <AnimatePresence mode='wait'>
        <Routes>      
          <Route element={<AuthGuard isPrivate={false}/>}>
            <Route element={<AuthLayout/>}>
              <Route path="/signin" element={<SignIn/>}/>
              <Route path="/signup" element={<SignUp/>}/>
              <Route path="/account-confirmation" element={<ConfirmationAccount/>}/>
              <Route path="/forgot-password" element={<ForgotPassword/>}/>
              <Route path="/new-password/:email/:code" element={<NewPassword/>}/>
            </Route>
          </Route>

          <Route element={<AppLayout/>}>
            <Route path='/' element={<Navigate to='/forms-manager' replace/>}/>
            <Route path='/customers' element={<Customers/>}/>
            <Route path='/customers/:customerId/responses' element={<CustomerResponses/>}/>
            <Route path='/forms-manager' element={<FormsManager/>}/>
            <Route path='/forms-manager/builder/new' element={<Builder/>}/>
            <Route path='/forms-manager/builder/edit/:formId' element={<Builder/>}/>
            <Route path='/new-answer/:formId' element={<Answer/>}/>
          </Route>
        </Routes>
      </AnimatePresence>
    </BrowserRouter>
  )
}

