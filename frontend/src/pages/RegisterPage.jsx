import React from 'react';
import RegisterForm from '../components/auth/RegisterForm';
import Header from '../components/layout/Header';

const RegisterPage = () => {
   return (
      <div className="bg-slate-950 min-h-screen flex flex-col">
         <Header />
         <div className="flex-grow flex items-center justify-center py-12">
            <RegisterForm />
         </div>
      </div>
   );
};

export default RegisterPage;
