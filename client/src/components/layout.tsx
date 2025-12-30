import { Link, useLocation } from "wouter";
import { IntroOverlay } from "./ui/intro-overlay";
import { WhatsAppButton } from "./ui/whatsapp-button";
import { ShoppingBag, Menu, X, Instagram, Facebook } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const [cartCount, setCartCount] = useState(0);
  
  const categories = [
    "Sneakers", "Formal", "Sliders", "Crocs", "Sports", "Boots", "Offer"
  ];

  useEffect(() => {
    const updateCartCount = () => {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      setCartCount(cart.length);
    };
    updateCartCount();
    window.addEventListener('storage', updateCartCount);
    const interval = setInterval(updateCartCount, 1000);
    return () => {
      window.removeEventListener('storage', updateCartCount);
      clearInterval(interval);
    };
  }, []);

  const NavLink = ({ href, children }: { href: string, children: React.ReactNode }) => {
    const isActive = location === href || location.startsWith(href + "/");
    return (
      <Link href={href} className={`
        text-sm font-bold uppercase tracking-widest transition-colors
        ${isActive ? "text-primary" : "text-white hover:text-primary"}
      `}>
        {children}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col text-white font-body selection:bg-primary selection:text-white">
      <IntroOverlay />
      <WhatsAppButton />
      
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-black/90 backdrop-blur-md border-b border-white/10">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-12 h-12 border-2 border-primary overflow-hidden bg-black flex items-center justify-center">
               <img src="/images/logo.jpeg" alt="Shoe Box Logo" className="w-full h-full object-contain" /> 
            </div>
            <span className="text-2xl font-display font-bold tracking-tighter uppercase group-hover:text-primary transition-colors">
              Shoe Box
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            <NavLink href="/">Home</NavLink>
            {categories.map(cat => (
              <NavLink key={cat} href={`/category/${cat.toLowerCase()}`}>
                {cat}
              </NavLink>
            ))}
            {user && <NavLink href="/admin">Admin</NavLink>}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <Link href="/cart" className="relative group flex items-center">
              <ShoppingBag className="w-6 h-6 text-white group-hover:text-primary transition-colors" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            
            <button 
              className="md:hidden text-white"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X /> : <Menu />}
            </button>
            
            {user ? (
               <Button 
                 variant="outline" 
                 size="sm" 
                 onClick={() => logout()}
                 className="hidden md:flex border-primary text-primary hover:bg-primary hover:text-white"
               >
                 Logout
               </Button>
            ) : (
              <Link href="/login" className="hidden md:block text-xs font-bold text-white/50 hover:text-white uppercase">
                Login
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-black border-t border-white/10 p-4 absolute w-full left-0 animate-in slide-in-from-top-2">
            <nav className="flex flex-col gap-4">
              <Link href="/" className="text-lg font-bold uppercase" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
              {categories.map(cat => (
                <Link 
                  key={cat} 
                  href={`/category/${cat.toLowerCase()}`}
                  className="text-lg font-bold uppercase text-white/80 hover:text-primary"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {cat}
                </Link>
              ))}
              {user && (
                <Link href="/admin" className="text-lg font-bold uppercase text-primary" onClick={() => setIsMobileMenuOpen(false)}>
                  Admin Dashboard
                </Link>
              )}
              {user ? (
                <button onClick={() => logout()} className="text-left text-sm text-red-500 uppercase font-bold mt-4">
                  Logout
                </button>
              ) : (
                <Link href="/login" className="text-sm text-white/50 uppercase font-bold mt-4" onClick={() => setIsMobileMenuOpen(false)}>
                  Login
                </Link>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-black border-t border-white/10 pt-16 pb-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="space-y-4">
              <h3 className="text-2xl font-display font-bold uppercase">Shoe <span className="text-primary">Box</span></h3>
              <p className="text-white/60 text-sm leading-relaxed">
                Premium footwear for the modern lifestyle. Sneakers, formals, and everything in between.
              </p>
              <div className="flex gap-4">
                <a 
                  href="https://www.instagram.com/shoe_box_mansa?igsh=d2d4bTI5eHRnYzJ2" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 border border-white/20 flex items-center justify-center hover:bg-white hover:text-black transition-colors"
                >
                  <Instagram size={18} />
                </a>
                <a href="#" className="w-10 h-10 border border-white/20 flex items-center justify-center hover:bg-white hover:text-black transition-colors">
                  <Facebook size={18} />
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-display font-bold uppercase text-lg mb-6">Categories</h4>
              <ul className="space-y-3 text-sm text-white/60">
                {categories.slice(0, 4).map(cat => (
                  <li key={cat}>
                    <Link href={`/category/${cat.toLowerCase()}`} className="hover:text-primary transition-colors">
                      {cat}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-display font-bold uppercase text-lg mb-6">Contact</h4>
              <ul className="space-y-3 text-sm text-white/60">
                <li>
                  <a href="mailto:Shoeboxmansa1@gmail.com" className="hover:text-primary transition-colors">
                    Shoeboxmansa1@gmail.com
                  </a>
                </li>
                <li>
                  <a href="tel:9624487284" className="hover:text-primary transition-colors">
                    +91 9624487284
                  </a>
                </li>
                <li>
                  <a 
                    href="https://maps.app.goo.gl/9hMwU7rNjuEWTjsB8" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="hover:text-primary transition-colors"
                  >
                    View on Map
                  </a>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-display font-bold uppercase text-lg mb-6">Newsletter</h4>
              <p className="text-xs text-white/40 mb-4">Subscribe for latest drops and offers.</p>
              <div className="flex">
                <input 
                  type="email" 
                  placeholder="EMAIL ADDRESS" 
                  className="bg-transparent border-b border-white/30 py-2 px-0 text-sm w-full focus:outline-none focus:border-primary placeholder:text-white/20"
                />
                <button className="text-primary font-bold uppercase text-xs hover:text-white ml-2">
                  Join
                </button>
              </div>
            </div>
          </div>
          
          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-white/40">
            <p>&copy; 2024 Shoe Box. All rights reserved.</p>
            <p className="mt-2 md:mt-0">Designed with passion.</p>
          </div>
        </div>
      </footer>

    </div>
  );
}
