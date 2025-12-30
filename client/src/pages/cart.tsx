import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function Cart() {
  const [cartItems, setCartItems] = useState<any[]>([]);

  useEffect(() => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCartItems(cart);
  }, []);

  const removeFromCart = (id: number) => {
    const updated = cartItems.filter(item => item.id !== id);
    setCartItems(updated);
    localStorage.setItem('cart', JSON.stringify(updated));
    window.dispatchEvent(new Event('storage'));
  };

  const total = cartItems.reduce((acc, item) => acc + item.price, 0);

  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-16 h-16 mx-auto text-white/20 mb-6" />
        <h2 className="text-3xl font-display font-bold uppercase mb-4">Your Cart is Empty</h2>
        <Link href="/">
          <Button className="bg-primary hover:bg-red-600 font-bold uppercase px-8">
            Start Shopping
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-display font-bold uppercase mb-10">Shopping Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-6">
          {cartItems.map((item) => (
            <div key={item.id} className="bg-card border border-white/10 p-4 rounded-lg flex gap-4">
              <div className="w-24 h-24 bg-white/5 rounded overflow-hidden">
                <img src={item.mainImage} alt={item.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold">{item.name}</h3>
                <p className="text-white/50 text-sm uppercase">{item.category}</p>
                <div className="text-primary font-bold mt-2">₹{item.price.toLocaleString('en-IN')}</div>
              </div>
              <button 
                onClick={() => removeFromCart(item.id)}
                className="text-white/30 hover:text-red-500 transition-colors self-start"
              >
                <Trash2 size={20} />
              </button>
            </div>
          ))}
        </div>

        <div className="bg-card border border-white/10 p-6 rounded-lg h-fit space-y-6">
          <h2 className="text-xl font-bold uppercase">Order Summary</h2>
          <div className="space-y-2">
            <div className="flex justify-between text-white/60">
              <span>Subtotal</span>
              <span>₹{total.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-white/60">
              <span>Shipping</span>
              <span className="text-green-500 font-bold">FREE</span>
            </div>
            <Separator className="bg-white/10 my-4" />
            <div className="flex justify-between text-xl font-bold">
              <span>Total</span>
              <span className="text-primary">₹{total.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <a 
            href={`https://wa.me/919624487284?text=${encodeURIComponent(`Hi, I'd like to order: \n${cartItems.map(i => `- ${i.name} (₹${i.price})`).join('\n')}\nTotal: ₹${total}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-primary hover:bg-red-600 text-white py-4 flex items-center justify-center gap-2 font-bold uppercase tracking-wider rounded transition-colors"
          >
            Checkout on WhatsApp <ArrowRight size={18} />
          </a>
        </div>
      </div>
    </div>
  );
}
