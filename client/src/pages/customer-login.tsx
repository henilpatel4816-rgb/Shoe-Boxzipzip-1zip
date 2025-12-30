import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CustomerLogin() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const endpoint = isRegister ? "/api/customer/register" : "/api/customer/login";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isRegister
            ? { phone, password, name, email, address }
            : { phone, password }
        ),
        credentials: "include"
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Error", description: data.message, variant: "destructive" });
        return;
      }
      toast({ title: "Success", description: isRegister ? "Account created!" : "Logged in!" });
      navigate("/");
    } catch (err) {
      toast({ title: "Error", description: "Failed to authenticate", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-black/70"></div>
      <Card className="relative z-10 w-full max-w-md bg-card border-white/10">
        <div className="pt-8 flex justify-center">
          <div className="w-32 h-32 border-4 border-primary overflow-hidden bg-black flex items-center justify-center">
            <img src="/images/logo.jpeg" alt="Logo" className="w-full h-full object-contain" />
          </div>
        </div>
        <CardHeader>
          <CardTitle className="text-center font-display text-2xl uppercase">
            {isRegister ? "Customer Register" : "Customer Login"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-white/70 block mb-2">Phone Number</label>
              <Input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="bg-background border-white/10"
                required
              />
            </div>
            {isRegister && (
              <>
                <div>
                  <label className="text-sm text-white/70 block mb-2">Name</label>
                  <Input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="bg-background border-white/10"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm text-white/70 block mb-2">Email (Optional)</label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="bg-background border-white/10"
                  />
                </div>
                <div>
                  <label className="text-sm text-white/70 block mb-2">Address (Optional)</label>
                  <Input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Your address"
                    className="bg-background border-white/10"
                  />
                </div>
              </>
            )}
            <div>
              <label className="text-sm text-white/70 block mb-2">Password</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
              {isRegister ? "Register" : "Login"}
            </Button>
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setName("");
                setEmail("");
                setAddress("");
              }}
              className="w-full text-sm text-white/50 hover:text-white transition"
            >
              {isRegister ? "Already have account? Login" : "Create new account"}
            </button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
