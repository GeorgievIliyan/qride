'use client';

import { useActionState } from 'react';
import { authenticate } from '@/app/lib/actions';

export default function LoginPage() {
  const [errorMessage, dispatch] = useActionState(authenticate, undefined);

  return (
    <div className="flex h-screen items-center justify-center">
      <form action={dispatch} className="flex flex-col gap-4 p-8 border rounded-md shadow-md w-96">
        <h1 className="text-2xl font-bold text-center">Login</h1>
        
        <label htmlFor="username">Username</label>
        <input 
          id="username" 
          name="username" 
          type="text" 
          required 
          className="border p-2 rounded" 
        />

        <label htmlFor="password">Password</label>
        <input 
          id="password" 
          name="password" 
          type="password" 
          required 
          className="border p-2 rounded" 
        />

        <button type="submit" className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600">
          Sign In
        </button>

        {errorMessage && (
          <p className="text-red-500 text-sm text-center">{errorMessage}</p>
        )}
      </form>
    </div>
  );
}