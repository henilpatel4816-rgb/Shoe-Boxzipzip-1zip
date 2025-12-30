import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";

// Pages
import Home from "@/pages/home";
import Category from "@/pages/category";
import ProductDetails from "@/pages/product-details";
import Admin from "@/pages/admin";
import Login from "@/pages/login";
import AdminLogin from "@/pages/admin-login";
import CustomerLogin from "@/pages/customer-login";
import Cart from "@/pages/cart";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/category/:name" component={Category} />
        <Route path="/product/:id" component={ProductDetails} />
        <Route path="/admin" component={Admin} />
        <Route path="/login" component={Login} />
        <Route path="/admin-login" component={AdminLogin} />
        <Route path="/customer-login" component={CustomerLogin} />
        <Route path="/cart" component={Cart} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
