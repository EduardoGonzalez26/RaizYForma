import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-24 text-center">
      <div className="space-y-3">
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
          Portal de expedientes
        </p>
        <h1 className="font-heading text-4xl font-semibold tracking-tight sm:text-5xl">
          Raíz y Forma
        </h1>
        <p className="mx-auto max-w-md text-muted-foreground">
          Portal de expedientes — fundación lista.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button disabled>Próximamente</Button>
        <Link
          href="/panel/login"
          className={buttonVariants({ variant: "outline" })}
        >
          Acceso al panel
        </Link>
      </div>
    </main>
  );
}
