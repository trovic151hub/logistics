import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import NotFound from "@/pages/not-found";
import { useEffect, useState } from "react";
import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";

// Auth Setup
setAuthTokenGetter(() => localStorage.getItem("token"));

function ProtectedRoute({ component: Component, ...rest }: any) {
  const { data: user, isLoading } = useGetMe({ query: { queryKey: getGetMeQueryKey(), retry: false } });

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  return <Component {...rest} user={user} />;
}

// Pages (Stubs for fast complete)
function Landing() {
  const { data: user } = useGetMe({ query: { queryKey: getGetMeQueryKey(), retry: false } });
  if (user) return <Redirect to="/dashboard" />;
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6">
      <h1 className="text-4xl font-bold text-primary mb-4">LogiRide</h1>
      <p className="text-lg text-gray-600 mb-8">Fast, reliable city delivery.</p>
      <div className="flex gap-4">
        <a href="/login" className="px-6 py-2 bg-primary text-white rounded-md font-medium">Log In</a>
        <a href="/register" className="px-6 py-2 bg-white text-primary border border-primary rounded-md font-medium">Register</a>
      </div>
    </div>
  );
}

function Login() {
  return <div className="p-8">Login Page</div>;
}

function Register() {
  return <div className="p-8">Register Page</div>;
}

function Dashboard({ user }: { user: any }) {
  return <div className="p-8">Dashboard for {user.name}</div>;
}

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/dashboard">
        {() => <ProtectedRoute component={Dashboard} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL?.replace(/\/$/, "") || ""}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
