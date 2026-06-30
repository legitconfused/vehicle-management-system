"use client";

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function Login() {
  const [serverError, setServerError] = useState<string | null>(null);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setServerError(null);
    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setServerError(result.error || 'Invalid email or password');
        return;
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('token', result.token);
        localStorage.setItem('user', JSON.stringify(result.user));
      }

      router.push(result.user?.role === 'FLEET_ADMIN' ? '/admin' : '/driver/profile');
    } catch {
      setServerError('Failed to connect to the server. Please try again later.');
    }
  };

  return (
    <div className="min-h-screen bg-primary flex flex-col items-center justify-center p-4 font-sans">
      <div className="flex flex-col items-center mb-8">
        <div className="bg-white text-primary font-black text-3xl px-4 py-2.5 rounded-xl mb-4 shadow-sm tracking-tight">
          VMS
        </div>
        <h1 className="text-white text-2xl md:text-3xl font-bold mb-2">
          Vehicle Management System
        </h1>
        <p className="text-white/80 text-sm md:text-base">
          Lagos State University, Ojo
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl w-full max-w-[450px] p-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6">
          Sign in to your account
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {serverError && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm border border-red-200 text-center flex items-center justify-center space-x-2 animate-in fade-in">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <span>{serverError}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-gray-900 block">
              Email Address<span className="text-destructive ml-0.5">*</span>
            </label>
            <input
              type="email"
              placeholder="yourname@lasu.edu.ng"
              className={`w-full px-3.5 py-3 rounded-lg border text-sm placeholder:text-gray-400 ${
                errors.email ? 'border-destructive' : 'border-gray-200'
              } focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors`}
              {...register('email')}
            />
            {errors.email && (
              <p className="text-destructive text-xs mt-1">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-gray-900 block">
              Password<span className="text-destructive ml-0.5">*</span>
            </label>
            <input
              type="password"
              placeholder="Enter your password"
              className={`w-full px-3.5 py-3 rounded-lg border text-sm placeholder:text-gray-400 ${
                errors.password ? 'border-destructive' : 'border-gray-200'
              } focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors`}
              {...register('password')}
            />
            {errors.password && (
              <p className="text-destructive text-xs mt-1">{errors.password.message}</p>
            )}
          </div>

          <div className="flex justify-end">
            <Link
              href="/auth/forgot-password"
              className="text-[#007090] text-sm hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary text-white font-bold py-3.5 rounded-lg hover:bg-primary/90 transition-colors mt-2 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Signing In...
              </>
            ) : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          New to LASU VMS?{' '}
          <Link href="/auth/signup" className="text-primary font-bold hover:underline">
            Create an account
          </Link>
        </div>

        <div className="mt-8 bg-gray-50/80 border border-gray-100 rounded-xl p-4 text-[13px] text-gray-500 space-y-2">
          <p>
            <span className="font-semibold text-gray-700">Demo:</span> Admin &rarr; admin@lasu.edu.ng / admin123
          </p>
          <p>
            <span className="text-transparent selection:text-gray-500">Demo:</span> Driver &rarr; driver@lasu.edu.ng / driver123
          </p>
        </div>
      </div>
    </div>
  );
}
