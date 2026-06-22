import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// En Next 16 el antiguo `middleware` se llama ahora `proxy`. Aquí refrescamos la
// sesión de Supabase (escribiendo las cookies en la respuesta) y aplicamos las
// guardas de ruta. La auth se re-verifica además dentro de los Server
// Components/Actions (ver lib/auth.ts): el proxy es solo la primera barrera.

const PROTECTED = ["/dashboard", "/admin", "/onboarding"];
const ADMIN_ONLY = ["/admin"];

function matchesAny(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

function roleOf(user: { app_metadata?: Record<string, unknown> } | null) {
  return (user?.app_metadata?.role as string | undefined) ?? "affiliate";
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { pathname } = request.nextUrl;

  // No logueado intentando una ruta protegida -> login (con redirect de vuelta).
  if (!user && matchesAny(pathname, PROTECTED)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  // Affiliate intentando una ruta de solo-admin -> su dashboard.
  if (user && matchesAny(pathname, ADMIN_ONLY) && roleOf(user) !== "admin") {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  // Ya logueado y entra a /login -> a su home según rol.
  if (user && pathname === "/login") {
    const url = request.nextUrl.clone();
    url.pathname = roleOf(user) === "admin" ? "/admin" : "/dashboard";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    // Todas las rutas excepto estáticos, imágenes, /api y assets con extensión.
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|api|.*\\.(?:svg|png|jpg|jpeg|gif|webp|css|js)$).*)",
  ],
};
