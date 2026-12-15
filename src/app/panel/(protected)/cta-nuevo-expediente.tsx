"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export function CtaNuevoExpediente() {
  const pathname = usePathname();

  if (pathname === "/panel/expedientes/nuevo") {
    return null;
  }

  return (
    <Link
      href="/panel/expedientes/nuevo"
      className={buttonVariants({
        size: "sm",
        className: "h-11 px-3 md:h-10",
      })}
    >
      <Plus aria-hidden="true" className="size-4" />
      Nuevo expediente
    </Link>
  );
}
