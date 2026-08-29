import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        // Reuse cached data across route navigations and refocuses instead of
        // hammering Supabase on every page view.
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  });


  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
  });

  // Dehydrate/hydrate the React Query cache with the SSR payload so the client's
  // first render matches the server HTML (fixes hydration mismatches and the
  // duplicate client-side fetch of products/categories).
  setupRouterSsrQueryIntegration({ router, queryClient });

  return router;
};
