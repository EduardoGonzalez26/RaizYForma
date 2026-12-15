import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 sm:py-24">
      <div className="flex w-full max-w-xl flex-col items-center gap-8 text-center">
        <div className="inline-flex rounded-2xl border border-border bg-card px-6 py-4 shadow-card">
          <Image
            src="/raiz-y-forma-logo.png"
            alt="Raíz y Forma"
            width={2814}
            height={580}
            preload
            className="h-auto w-[220px] sm:w-[260px]"
          />
        </div>

        <div className="space-y-4">
          <span
            aria-hidden="true"
            className="mx-auto block h-1 w-12 rounded-full bg-brand-secondary"
          />
          <h1 className="font-heading text-4xl font-semibold tracking-tight sm:text-5xl">
            Portal de expedientes
          </h1>
          <p className="mx-auto max-w-lg text-base leading-relaxed text-muted-foreground">
            Reúne los datos y documentos de cada póliza jurídica en un solo
            lugar. El equipo de Raíz y Forma da seguimiento desde el panel.
          </p>
        </div>

        <Link href="/panel/login" className={buttonVariants({ size: "lg" })}>
          Acceso al panel
        </Link>

        <p className="text-xs text-muted-foreground">
          Raíz y Forma · Uso interno
        </p>
      </div>
    </main>
  );
}
