import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/supabase/database.types";

export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY",
    );
  }

  let response = NextResponse.next({ request });
  const pendingCookies: Array<(res: NextResponse) => void> = [];
  const pendingHeaders: Array<(res: NextResponse) => void> = [];

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));

        cookiesToSet.forEach(({ name, value, options }) => {
          pendingCookies.push((res) => res.cookies.set(name, value, options));
        });

        Object.entries(headers).forEach(([key, value]) => {
          pendingHeaders.push((res) => res.headers.set(key, value));
        });

        response = NextResponse.next({ request });
        pendingCookies.forEach((apply) => apply(response));
        pendingHeaders.forEach((apply) => apply(response));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isLoginRoute = pathname === "/panel/login";
  const isPanelRoute = pathname === "/panel" || pathname.startsWith("/panel/");

  function redirectTo(target: string) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = target;
    redirectUrl.search = "";

    const redirectResponse = NextResponse.redirect(redirectUrl);
    pendingCookies.forEach((apply) => apply(redirectResponse));
    pendingHeaders.forEach((apply) => apply(redirectResponse));
    return redirectResponse;
  }

  if (isPanelRoute && !isLoginRoute && !user) {
    return redirectTo("/panel/login");
  }

  if (isLoginRoute && user) {
    return redirectTo("/panel/expedientes");
  }

  return response;
}

export const config = {
  matcher: ["/panel/:path*"],
};
