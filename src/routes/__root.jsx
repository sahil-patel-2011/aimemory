import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider, useAuth } from "@/lib/AuthContext";
import HubProvider from "@/components/HubProvider";
import { Base44Scripts } from "base44:document";
import appCss from "@/index.css?url";
import Shell from "@/components/frame/Shell";

export const Route = createRootRoute({
  // Per-page <title>/meta come from each route's head(); this is the shared base.
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "NexusCore" },
      { name: "description", content: "A local Markdown memory vault for your desktop AI tools." },
    ],
    // No icon link: the platform adds the app's logo when serving.
    links: [
      { rel: "stylesheet", href: appCss },
    ],
  }),
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  shellComponent: RootDocument,
  component: RootComponent,
});

function RootComponent() {
  return (
    <AuthProvider>
      <Workspace />
      <Toaster theme="light" />
    </AuthProvider>
  );
}

function Workspace() {
  const { user, logout, isLoadingAuth } = useAuth();
  if (isLoadingAuth) return <div className="empty">Opening workspace…</div>;
  return <HubProvider user={user} logout={logout}><Shell><Outlet /></Shell></HubProvider>;
}

// The document. There is no index.html: the server renders <html> from here.
function RootDocument({ children }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      {/* data-react-root: the builder's preview bridge looks for #root and falls back to this. */}
      <body data-react-root="true">
        {children}
        <Base44Scripts />
        <Scripts />
      </body>
    </html>
  );
}