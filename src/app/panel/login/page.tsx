import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Iniciar sesión — Raíz y Forma",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-svh flex-1 flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-2 text-center">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
            Raíz y Forma
          </p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight">
            Acceso al panel
          </h1>
          <p className="text-sm text-muted-foreground">
            Ingresa con tu cuenta de personal.
          </p>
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
