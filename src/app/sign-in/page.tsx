"use client";

import * as Clerk from "@clerk/elements/common";
import * as SignIn from "@clerk/elements/sign-in";
import { useUser } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const LoginPage = () => {
  const { isSignedIn, user, isLoaded } = useUser();
  const router = useRouter();
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Handle authentication state changes
  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      sessionStorage.removeItem('auth_redirect');
      return;
    }

    if (isLoaded && isSignedIn && user) {
      const role = user.publicMetadata.role as string;
      if (role && !isRedirecting) {
        setIsRedirecting(true);
        const targetPath = `/dashboard/${role}`;
        
        const storedRedirect = sessionStorage.getItem('auth_redirect');
        
        if (!storedRedirect) {
          sessionStorage.setItem('auth_redirect', 'in-progress');
          router.push(targetPath);
        } else {
          sessionStorage.removeItem('auth_redirect');
        }
      }
    }
  }, [isLoaded, isSignedIn, user, router, isRedirecting]);

  // Loading state
  if (!isLoaded || (isLoaded && isSignedIn)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#afbad4]/10 to-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#fc996e]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#afbad4]/10 to-white">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 rounded-full bg-[#f2afa4] opacity-20 blur-xl animate-pulse"></div>
        <div className="absolute bottom-40 right-20 w-40 h-40 rounded-full bg-[#afbad4] opacity-15 blur-xl animate-pulse"></div>
      </div>

      {/* Header */}
      <header className="relative w-full bg-white py-4 px-6 shadow-sm z-10">
        <div className="max-w-6xl mx-auto">
          <Link href="/" className="inline-block hover:scale-105 transition-transform">
            <Image
              src="/logo.png"
              alt="Logo de l'entreprise"
              width={180}
              height={60}
              className="h-12 w-auto object-contain"
            />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative flex-1 flex items-center justify-center p-6 z-10">
        <SignIn.Root>
          <SignIn.Step
            name="start"
            className="rounded-2xl shadow-lg flex flex-col md:flex-row w-full max-w-5xl overflow-hidden bg-white border border-gray-200 hover:shadow-xl transition-shadow"
          >
            {/* Form Section */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 md:p-12 space-y-8">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="flex items-center gap-3">
                  <Image 
                    src="/logo-small.png" 
                    alt="" 
                    width={48} 
                    height={48}
                    className="h-12 w-auto hover:scale-105 transition-transform"
                  />
                  <h1 className="text-2xl font-bold text-[#1c3464]">
                    Portail Employé
                  </h1>
                </div>
                <p className="text-[#57709d] text-sm">
                  Connectez-vous pour signaler des problèmes d'équipement et accéder au support
                </p>
              </div>

              <div className="w-full max-w-md space-y-6">
                <Clerk.GlobalError className="text-sm text-red-500 text-center p-3 bg-red-50 rounded-lg border border-red-100" />

                <Clerk.Field name="identifier" className="space-y-2">
                  <Clerk.Label className="block text-sm font-medium text-[#1c3464]">
                    Email professionnel
                  </Clerk.Label>
                  <Clerk.Input
                    type="email"
                    required
                    className="w-full px-4 py-3 border border-[#afbad4] rounded-full focus:ring-2 focus:ring-[#fc996e] focus:border-[#fc996e] transition-all shadow-sm"
                    placeholder="vous@entreprise.com"
                  />
                  <Clerk.FieldError className="text-sm text-red-500 mt-1" />
                </Clerk.Field>

                <Clerk.Field name="password" className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Clerk.Label className="block text-sm font-medium text-[#1c3464]">
                      Mot de passe
                    </Clerk.Label>
                  </div>
                  <Clerk.Input
                    type="password"
                    required
                    className="w-full px-4 py-3 border border-[#afbad4] rounded-full focus:ring-2 focus:ring-[#fc996e] focus:border-[#fc996e] transition-all shadow-sm"
                    placeholder="••••••••"
                  />
                  <Clerk.FieldError className="text-sm text-red-500 mt-1" />
                </Clerk.Field>

                <SignIn.Action
                  submit
                  className="w-full bg-gradient-to-r from-[#fc996e] to-[#ee7c54] hover:from-[#ee7c54] hover:to-[#fc996e] text-white font-medium py-3 px-4 rounded-full transition-all shadow-lg hover:shadow-xl hover:scale-[1.02] flex items-center justify-center gap-2"
                >
                  Se connecter
                </SignIn.Action>
              </div>

              <div className="text-center text-sm text-[#57709d]">
                Besoin d'aide ?{' '}
                <a href="#" className="text-[#fc996e] hover:underline font-medium">
                  Contacter le support IT
                </a>
              </div>
            </div>

            {/* Image Section */}
            <div className="hidden md:block flex-1 relative min-h-[400px]">
  <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
    <Image
      src="/LoginPage.jpg"
      alt="Illustration de connexion"
      width={800}  // Adjust these dimensions to control image size
      height={800}
      className="object-contain w-auto h-auto max-w-[90%] max-h-[90%] hover:scale-105 transition-transform"
      priority
    />
  </div>
</div>
          </SignIn.Step>
        </SignIn.Root>
      </main>
    </div>
  );
};

export default LoginPage;