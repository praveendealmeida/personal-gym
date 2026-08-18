import { createServerClient } from "@supabase/ssr";
import { jwtVerify } from "jose";
import { NextResponse, type NextRequest } from "next/server";
import { CLIENT_SESSION_COOKIE } from "@/lib/auth/session";

async function verifyClientToken(token: string) {
  try {
    const secret = new TextEncoder().encode(process.env.SESSION_SECRET);
    const { payload } = await jwtVerify(token, secret);
    if (typeof payload.clientId !== "string") return null;
    return { clientId: payload.clientId };
  } catch {
    return null;
  }
}

/**
 * Freshly checks the client's access window directly against Supabase
 * (service role, via REST) on every request — this is the CRITICAL ACCESS
 * GATING check: if access_end has passed, the client is redirected to
 * /expired regardless of how recently they logged in.
 */
async function isClientAccessActive(clientId: string): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

  const res = await fetch(
    `${url}/rest/v1/clients?id=eq.${clientId}&select=access_start,access_end`,
    {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
      cache: "no-store",
    },
  );

  if (!res.ok) return false;
  const rows: { access_start: string; access_end: string }[] = await res.json();
  const row = rows[0];
  if (!row) return false;

  const today = new Date().toISOString().slice(0, 10);
  return today >= row.access_start && today <= row.access_end;
}

async function handleDashboardRoute(request: NextRequest) {
  const token = request.cookies.get(CLIENT_SESSION_COOKIE)?.value;
  const loginUrl = new URL("/login", request.url);

  if (!token) {
    return NextResponse.redirect(loginUrl);
  }

  const session = await verifyClientToken(token);
  if (!session) {
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete(CLIENT_SESSION_COOKIE);
    return response;
  }

  const active = await isClientAccessActive(session.clientId);
  if (!active) {
    return NextResponse.redirect(new URL("/expired", request.url));
  }

  return NextResponse.next();
}

async function handleAdminRoute(request: NextRequest) {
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

  if (!user) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/dashboard")) {
    return handleDashboardRoute(request);
  }

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    return handleAdminRoute(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
