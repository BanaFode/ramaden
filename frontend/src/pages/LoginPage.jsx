import React from 'react';
import LoginForm from '../components/auth/LoginForm';
import Header from '../components/layout/Header';

const LoginPage = () => {
   return (
      <div className="bg-slate-950 min-h-screen flex flex-col">
         <Header />
         <div className="flex-grow flex items-center justify-center py-12">
            <LoginForm />
         </div>
      </div>
   );
};

export default LoginPage;
