import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Iniciar sesión — Raíz y Forma",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-svh flex-1 flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm space-y-7">
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="inline-flex rounded-2xl border border-border bg-card px-6 py-4 shadow-card">
            <Image
              src="/raiz-y-forma-logo.png"
              alt="Raíz y Forma"
              width={2814}
              height={580}
              preload
              className="h-auto w-[220px]"
            />
          </div>
          <div className="space-y-2">
            <h1 className="font-heading text-3xl font-semibold tracking-tight">
              Acceso al panel
            </h1>
            <p className="text-sm text-muted-foreground">
              Ingresa con tu cuenta de personal.
            </p>
          </div>
        </div>

        <LoginForm />

        <p className="text-center text-xs text-muted-foreground">
          <Link
            href="/"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Volver al inicio
          </Link>
        </p>
      </div>
    </main>
  );
}
