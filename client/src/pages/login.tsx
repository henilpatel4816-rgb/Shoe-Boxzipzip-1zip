import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, Instagram } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerPassword, setCustomerPassword] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmailField, setCustomerEmailField] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [customerMode, setCustomerMode] = useState("login");
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: adminEmail, password: adminPassword }),
        credentials: "include"
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Error", description: data.message, variant: "destructive" });
        return;
      }
      toast({ title: "Success", description: "Admin logged in!" });
      setShowAdminModal(false);
      navigate("/admin");
    } catch (err) {
      toast({ title: "Error", description: "Failed to authenticate", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const endpoint = customerMode === "login" ? "/api/customer/login" : "/api/customer/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          customerMode === "login"
            ? { phone: customerPhone, password: customerPassword }
            : { phone: customerPhone, password: customerPassword, name: customerName, email: customerEmailField, address: customerAddress }
        ),
        credentials: "include"
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Error", description: data.message, variant: "destructive" });
        return;
      }
      toast({ title: "Success", description: customerMode === "login" ? "Logged in!" : "Account created!" });
      navigate("/");
    } catch (err) {
      toast({ title: "Error", description: "Failed to authenticate", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1595341888016-a392ef81b7de?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-20 blur-sm"></div>
      <div className="absolute inset-0 bg-black/70"></div>

      <div className="relative z-10 w-full max-w-2xl">
        <div className="mb-12 text-center">
          <button 
            onClick={() => setShowAdminModal(true)}
            className="w-20 h-20 border-4 border-primary mx-auto mb-6 transform rotate-3 flex items-center justify-center bg-black hover:bg-primary/10 transition-colors cursor-pointer"
          >
            <span className="font-display font-bold text-3xl text-white">SB</span>
          </button>
          <h1 className="text-4xl font-display font-bold uppercase mb-2">Shoe Box</h1>
          <p className="text-white/50 mb-8">Create account or login to shop</p>

          {/* Social Links */}
          <div className="flex justify-center gap-4 mb-12">
            <a 
              href="https://www.instagram.com/shoe_box_mansa?igsh=d2d4bTI5eHRnYzJ2"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-white/60 hover:text-primary transition-colors"
            >
              <Instagram className="w-5 h-5" />
              <span className="text-sm">@shoe_box_mansa</span>
            </a>
          </div>
        </div>

        {/* Customer Login/Register */}
        <Card className="bg-card border-white/10">
          <CardHeader>
            <CardTitle className="font-display text-2xl uppercase text-center">Customer Access</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={customerMode} onValueChange={setCustomerMode} className="space-y-4">
              <TabsList className="grid w-full grid-cols-2 bg-background">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="space-y-4 mt-6">
                <form onSubmit={handleCustomerSubmit} className="space-y-4">
                  <div>
                    <label className="text-sm text-white/70 block mb-2">Phone Number</label>
                    <Input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="bg-background border-white/10"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-sm text-white/70 block mb-2">Password</label>
                    <Input
                      type="password"
                      value={customerPassword}
                      onChange={(e) => setCustomerPassword(e.target.value)}
                      placeholder="••••••••"
                      className="bg-background border-white/10"
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-primary hover:bg-red-600 font-bold uppercase"
                  >
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Login
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="register" className="space-y-4 mt-6">
                <form onSubmit={handleCustomerSubmit} className="space-y-3">
                  <div>
                    <label className="text-sm text-white/70 block mb-2">Name</label>
                    <Input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your name"
                      className="bg-background border-white/10"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-sm text-white/70 block mb-2">Phone Number</label>
                    <Input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="bg-background border-white/10"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-sm text-white/70 block mb-2">Email (Optional)</label>
                    <Input
                      type="email"
                      value={customerEmailField}
                      onChange={(e) => setCustomerEmailField(e.target.value)}
                      placeholder="your@email.com"
                      className="bg-background border-white/10"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-white/70 block mb-2">Address (Optional)</label>
                    <Input
                      type="text"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="Your address"
                      className="bg-background border-white/10"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-white/70 block mb-2">Password</label>
                    <Input
                      type="password"
                      value={customerPassword}
                      onChange={(e) => setCustomerPassword(e.target.value)}
                      placeholder="••••••••"
                      className="bg-background border-white/10"
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-primary hover:bg-red-600 font-bold uppercase text-sm"
                  >
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Account
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Admin Login Modal - Hidden */}
      <Dialog open={showAdminModal} onOpenChange={setShowAdminModal}>
        <DialogContent className="bg-card border-white/10 text-white">
          <DialogHeader>
            <DialogTitle className="font-display font-bold text-2xl uppercase">Admin Login</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleAdminSubmit} className="space-y-4 pt-4">
            <div>
              <label className="text-sm text-white/70 block mb-2">Email</label>
              <Input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@shoebox.com"
                className="bg-background border-white/10"
                required
              />
            </div>
            <div>
              <label className="text-sm text-white/70 block mb-2">Password</label>
              <Input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-background border-white/10"
                required
              />
            </div>
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary hover:bg-red-600 font-bold uppercase"
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Login
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
