import { createServerClient } from "@supabase/ssr";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { optionsCookies, supabaseCle, supabaseUrl } from "@/lib/supabase";

/**
 * Espace administrateur : prolonge la connexion et envoie les visiteurs non connectés
 * vers la page de connexion. Les droits sont vérifiés ensuite, dans chaque page et
 * chaque action (lib/admin.ts), puis par la base elle-même.
 */
export async function proxy(request: NextRequest) {
  let reponse = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseCle, {
    cookieOptions: optionsCookies,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(liste, entetes) {
        liste.forEach(({ name, value }) => request.cookies.set(name, value));
        reponse = NextResponse.next({ request });
        liste.forEach(({ name, value, options }) => reponse.cookies.set(name, value, options));
        Object.entries(entetes).forEach(([nom, valeur]) => reponse.headers.set(nom, valeur));
      },
    },
  });
  const cookies = request.cookies.getAll();
  const { data, error } = await supabase.auth.getClaims();

  // Supabase injoignable ne veut pas dire déconnecté : la page affichera alors son propre message
  if (data?.claims || isAuthRetryableFetchError(error)) return reponse;
  if (request.method !== "GET" || request.nextUrl.pathname === "/admin/connexion") return reponse;

  const redirection = NextResponse.redirect(new URL("/admin/connexion", request.url));
  // Efface la connexion expirée ou refusée : sans cela, la page de connexion pourrait renvoyer ici sans fin
  for (const { name } of cookies) if (name.startsWith("sb-")) redirection.cookies.set(name, "", { ...optionsCookies, maxAge: 0 });
  return redirection;
}

export const config = { matcher: ["/admin/:path*"] };
