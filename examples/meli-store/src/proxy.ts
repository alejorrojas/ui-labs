import { NextResponse, type NextRequest } from "next/server";

const UID_COOKIE = "meli_uid";
const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * Every visitor gets a stable anonymous id, so analytics and server code can tell visitors apart even without `?uid=`.
 * - `?uid=` (bots, demo links) wins and is persisted.
 * - Otherwise an existing `meli_uid` cookie is kept.
 * - Otherwise a new anonymous id is minted.
 * The id is also injected into this request's cookies, so server components see it on the first visit.
 */
export function proxy(request: NextRequest) {
  const fromUrl = request.nextUrl.searchParams.get("uid") || undefined;
  const existing = request.cookies.get(UID_COOKIE)?.value;
  const uid = fromUrl ?? existing ?? `anon-${crypto.randomUUID().slice(0, 12)}`;
  if (uid === existing) return NextResponse.next();

  request.cookies.set(UID_COOKIE, uid);
  const res = NextResponse.next({ request: { headers: request.headers } });
  res.cookies.set(UID_COOKIE, uid, { path: "/", maxAge: ONE_YEAR, sameSite: "lax" });
  return res;
}

export const config = {
  // Pages only: skip Next internals, API routes and static files.
  matcher: ["/((?!_next/|api/|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|map|txt)$).*)"],
};
