import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import setupFetchInterceptor from "./lib/fetch-interceptor";
import { AuthProvider, useAuth } from "./lib/auth-context";

import AppLayout from "./components/layout/AppLayout";
import Login from "./pages/login";
import Signup from "./pages/signup";
import Dashboard from "./pages/dashboard";
import Members from "./pages/members";
import Trainers from "./pages/trainers";
import Attendance from "./pages/attendance";
import Workouts from "./pages/workouts";
import TrainerPanel from "./pages/trainer-panel";
import Reports from "./pages/reports";
import NotFound from "@/pages/not-found";

setupFetchInterceptor();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ component: Component, roles }: { component: React.ComponentType; roles?: string[] }) {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Redirect to={user.role === "admin" ? "/dashboard" : "/trainer-panel"} />;
  }

  return (
    <AppLayout>
      <Component />
    </AppLayout>
  );
}

function LoginRoute() {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated) {
    return <Redirect to={user?.role === "admin" ? "/dashboard" : "/trainer-panel"} />;
  }
  return <Login />;
}

function SignupRoute() {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated) {
    return <Redirect to={user?.role === "admin" ? "/dashboard" : "/trainer-panel"} />;
  }
  return <Signup />;
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={LoginRoute} />
      <Route path="/signup" component={SignupRoute} />
      <Route path="/">
        <Redirect to="/dashboard" />
      </Route>
      <Route path="/dashboard">
        <ProtectedRoute component={Dashboard} roles={["admin"]} />
      </Route>
      <Route path="/members">
        <ProtectedRoute component={Members} roles={["admin"]} />
      </Route>
      <Route path="/trainers">
        <ProtectedRoute component={Trainers} roles={["admin"]} />
      </Route>
      <Route path="/attendance">
        <ProtectedRoute component={Attendance} roles={["admin"]} />
      </Route>
      <Route path="/reports">
        <ProtectedRoute component={Reports} roles={["admin"]} />
      </Route>
      <Route path="/workouts">
  <ProtectedRoute component={Workouts} roles={["admin", "trainer"]} />
</Route>
      <Route path="/trainer-panel">
        <ProtectedRoute component={TrainerPanel} roles={["trainer"]} />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
