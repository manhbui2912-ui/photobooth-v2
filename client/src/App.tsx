import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import NotFound from "@/pages/not-found";
import PhotoboothPage from "@/pages/photobooth";
import FeedbackPage from "@/pages/feedback";
import FramesPage from "@/pages/frames";
import CreateFramePage from "@/pages/create-frame";
import ContributePage from "@/pages/contribute";
import ContactPage from "@/pages/contact";

function Router() {
  return (
    <Switch>
      <Route path="/" component={PhotoboothPage} />
      <Route path="/feedback" component={FeedbackPage} />
      <Route path="/frames" component={FramesPage} />
      <Route path="/create-frame" component={CreateFramePage} />
      <Route path="/contribute" component={ContributePage} />
      <Route path="/contact" component={ContactPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const sidebarStyle = {
    "--sidebar-width": "280px",
    "--sidebar-width-icon": "0px",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={sidebarStyle as React.CSSProperties}>
          <div className="flex min-h-screen w-full bg-gradient-to-br from-pink-100 via-pink-50 to-white">
            <AppSidebar />
            <main className="flex-1 overflow-auto">
              <div className="p-2 flex items-center gap-2">
                <SidebarTrigger data-testid="button-sidebar-toggle" />
              </div>
              <Router />
            </main>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
