import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { CustomerSessionContext } from "@/hooks/use-customer-session";
import { CustomerPreferencesProvider } from "@/components/customer-preferences";
import { CartProvider } from "@/hooks/use-cart";
import { accountDestination, redirectFor } from "@/lib/account-destination";
import { reportLovableError } from "../lib/lovable-error-reporting";

// Read once when the page loads, before the sign-in client consumes the address: an invitation
// or password e-mail link signs the visitor in without a password of their own, wherever it lands.
let pendingEmailLink =
  typeof window !== "undefined" &&
  /(^|[#&])(type=(invite|recovery)|error_code=otp_expired)(&|$)/.test(window.location.hash);

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Stranica nije pronađena</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Stranica koju tražiš ne postoji ili je premještena.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Na početnu
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Stranica se nije učitala
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Došlo je do pogreške. Osvježi stranicu ili se vrati na početnu.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Pokušaj ponovno
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Na početnu
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#174C35" },
      { name: "application-name", content: "Pokupi" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "Pokupi" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { title: "Pokupi — hrana iz lokalnih restorana" },
      {
        name: "description",
        content: "Naruči unaprijed iz lokalnih restorana i pokupi svoju narudžbu bez čekanja.",
      },
      { property: "og:title", content: "Pokupi — hrana iz lokalnih restorana" },
      {
        property: "og:description",
        content: "Naruči unaprijed iz lokalnih restorana i pokupi svoju narudžbu bez čekanja.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/icons/pokupi-180.png", sizes: "180x180" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="hr">
      <head>
        <HeadContent />
      </head>
      <body className="bg-background font-sans antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

// Keeps every signed-in account inside its own space: an admin, a restaurant and a customer cannot open each other's pages.
function RoleSpace({ userId }: { userId: string | null }) {
  const router = useRouter();
  const pathname = useLocation({ select: (location) => location.pathname });
  const home = useQuery({ queryKey: ["account-home", userId], enabled: userId !== null, staleTime: 5 * 60_000, queryFn: () => accountDestination(userId ?? "") });
  const target = userId && home.data ? redirectFor(pathname, home.data) : null;
  useEffect(() => {
    if (target === "/restoran") void router.navigate({ to: "/restoran", search: { tab: "narudzbe" }, replace: true });
    else if (target) void router.navigate({ to: target, replace: true });
  }, [router, target]);
  return target ? null : <Outlet />;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const isSignedIn = userId !== null;

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUserId(session?.user.id ?? null);
      if (event === "PASSWORD_RECOVERY" || (pendingEmailLink && session?.user)) {
        pendingEmailLink = false;
        void router.navigate({ to: "/reset-password", replace: true });
      }
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
        void queryClient.cancelQueries({ queryKey: ["customer-preferences"] });
        queryClient.removeQueries({ queryKey: ["customer-preferences"] });
        void queryClient.cancelQueries({ queryKey: ["customer-addresses"] });
        queryClient.removeQueries({ queryKey: ["customer-addresses"] });
        void queryClient.cancelQueries({ queryKey: ["customer-orders"] });
        queryClient.removeQueries({ queryKey: ["customer-orders"] });
        void queryClient.cancelQueries({ queryKey: ["saved-address"] });
        queryClient.removeQueries({ queryKey: ["saved-address"] });
        void queryClient.cancelQueries({ queryKey: ["address-suggestions"] });
        queryClient.removeQueries({ queryKey: ["address-suggestions"] });
      }
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });

    // An expired link signs nobody in, so no event follows: explain it on the password page.
    if (pendingEmailLink && window.location.hash.includes("error_code=otp_expired")) {
      pendingEmailLink = false;
      void router.navigate({ to: "/reset-password", replace: true });
    }

    return () => subscription.unsubscribe();
  }, [queryClient, router]);

  return (
    <QueryClientProvider client={queryClient}>
      <CustomerSessionContext.Provider value={isSignedIn}>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <CustomerPreferencesProvider><CartProvider><RoleSpace userId={userId} /></CartProvider></CustomerPreferencesProvider>
      </CustomerSessionContext.Provider>
      <Toaster position="top-center" richColors />
    </QueryClientProvider>
  );
}
