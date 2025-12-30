import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight, X, Clock } from "lucide-react";
import { useProducts } from "@/hooks/use-products";
import { ProductCard } from "@/components/product-card";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { data: products, isLoading } = useProducts();
  const [showOffer, setShowOffer] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [offerConfig, setOfferConfig] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [currentSlide, setCurrentSlide] = useState(0);

  const heroImages = [
    "/images/sneakers.jpg",
    "/images/formal.jpg",
    "/images/sports.jpg",
    "/images/sliders.jpg"
  ];

  useEffect(() => {
    // Check if welcome popup already shown this session
    const shown = sessionStorage.getItem("welcomeShown");
    if (!shown) {
      setTimeout(() => setShowWelcome(true), 1500);
      sessionStorage.setItem("welcomeShown", "true");
    }

    fetch("/api/offer-config")
      .then(res => res.json())
      .then(data => {
        if (data.isEnabled) {
          setOfferConfig(data);
          setShowOffer(true);
        }
      });

    const slideTimer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 4000);

    return () => clearInterval(slideTimer);
  }, []);

  useEffect(() => {
    if (!offerConfig?.endTime) return;

    const timer = setInterval(() => {
      const end = new Date(offerConfig.endTime).getTime();
      const now = new Date().getTime();
      const distance = end - now;

      if (distance < 0) {
        clearInterval(timer);
        setShowOffer(false);
        return;
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000)
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [offerConfig]);
  const latestProducts = products?.slice(0, 8); // Show latest 8

  const categories = [
    { name: "Sneakers", img: "/images/sneakers.jpg" },
    { name: "Formal", img: "/images/formal.jpg" },
    { name: "Sports", img: "/images/sports.jpg" },
    { name: "Sliders", img: "/images/sliders.jpg" },
    { name: "Crocs", img: "/images/crocs.jpg" },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center overflow-hidden">
        {/* Abstract Background */}
        <div className="absolute inset-0 bg-neutral-900">
           <AnimatePresence mode="wait">
             <motion.div
               key={currentSlide}
               initial={{ opacity: 0 }}
               animate={{ opacity: 0.4 }}
               exit={{ opacity: 0 }}
               transition={{ duration: 1.5 }}
               className="absolute inset-0 bg-cover bg-center mix-blend-overlay"
               style={{ backgroundImage: `url('${heroImages[currentSlide]}')` }}
             />
           </AnimatePresence>
           <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
           <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="max-w-2xl"
          >
            <h1 className="text-6xl md:text-8xl font-display font-bold uppercase leading-[0.9] mb-8">
              Step Up <br/> <span className="text-stroke">Your Game</span>
            </h1>
            <p className="text-white/70 text-lg mb-10 max-w-md">
              Discover the latest trends in footwear. From street-style sneakers to classic formals, we have the perfect pair for every occasion.
            </p>
            
            <div className="flex gap-4">
              <Link href="/category/sneakers">
                <button className="bg-primary hover:bg-red-600 text-white px-8 py-4 font-bold uppercase tracking-wider transition-colors">
                  Shop Now
                </button>
              </Link>
              <Link href="/category/offer">
                <button className="border border-white/30 hover:bg-white hover:text-black text-white px-8 py-4 font-bold uppercase tracking-wider transition-colors">
                  View Offers
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-20 bg-black">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <h2 className="text-4xl md:text-5xl font-display font-bold uppercase">
              Shop By <span className="text-primary">Category</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((cat, idx) => (
              <Link key={cat.name} href={`/category/${cat.name.toLowerCase()}`}>
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ y: -10 }}
                  className="group relative h-[400px] cursor-pointer overflow-hidden border border-white/10"
                >
                  <img 
                    src={cat.img} 
                    alt={cat.name} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent"></div>
                  <div className="absolute bottom-6 left-6">
                    <h3 className="text-2xl font-display font-bold uppercase text-white group-hover:text-primary transition-colors">
                      {cat.name}
                    </h3>
                    <div className="h-1 w-12 bg-primary mt-2 group-hover:w-full transition-all duration-300"></div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Marquee Banner */}
      <div className="bg-primary py-4 overflow-hidden whitespace-nowrap">
        <div className="inline-block animate-[marquee_20s_linear_infinite]">
          {[...Array(10)].map((_, i) => (
            <span key={i} className="text-black font-display font-bold text-2xl uppercase mx-8">
              New Arrivals • Free Shipping • Premium Quality • Best Prices • 
            </span>
          ))}
        </div>
      </div>

      {/* Latest Products */}
      <section className="py-20 bg-[#0a0a0a]">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-4xl md:text-5xl font-display font-bold uppercase">
              Latest <span className="text-stroke-red">Drops</span>
            </h2>
            <Link href="/category/all" className="hidden md:flex items-center gap-2 text-white hover:text-primary font-bold uppercase tracking-wider text-sm transition-colors">
              View All <ArrowRight size={16} />
            </Link>
          </div>

          {isLoading ? (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-[400px] bg-white/5 animate-pulse"></div>
                ))}
             </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {latestProducts?.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
              {(!latestProducts || latestProducts.length === 0) && (
                 <div className="col-span-full py-20 text-center text-white/50">
                    <p>No products available yet. Check back soon!</p>
                 </div>
              )}
            </div>
          )}
          
          <div className="mt-12 text-center md:hidden">
            <Link href="/category/all">
               <button className="border border-white/20 text-white px-8 py-3 uppercase font-bold text-sm w-full">
                 View All Products
               </button>
            </Link>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {showWelcome && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.5, opacity: 0, y: 100 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.5, opacity: 0, y: 100 }}
              transition={{ type: "spring", damping: 20, stiffness: 100 }}
              className="relative bg-neutral-900 border border-primary/30 p-10 max-w-lg w-full rounded-3xl shadow-[0_0_50px_rgba(255,0,0,0.2)] text-center overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-primary"></div>
              
              <motion.div
                initial={{ rotate: -10, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ delay: 0.3, type: "spring" }}
                className="w-24 h-24 border-4 border-primary rounded-2xl flex items-center justify-center mx-auto mb-8 rotate-3"
              >
                <img src="/images/logo.jpeg" alt="Logo" className="w-full h-full object-cover rounded-xl" />
              </motion.div>

              <h2 className="text-5xl font-display font-bold uppercase mb-4 tracking-tighter">
                Welcome to <br/> <span className="text-primary">Shoe Box</span>
              </h2>
              
              <p className="text-white/60 mb-10 text-lg">
                Your destination for premium footwear. Step into style with our latest collection.
              </p>

              <Button 
                onClick={() => setShowWelcome(false)}
                className="w-full bg-primary hover:bg-red-600 text-white h-16 text-xl font-bold uppercase tracking-widest transition-all hover:scale-105 active:scale-95"
              >
                Let's Go
              </Button>
            </motion.div>
          </div>
        )}

        {showOffer && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-card border border-white/10 p-8 max-w-md w-full rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
              <button 
                onClick={() => setShowOffer(false)}
                className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>

              <div className="text-center">
                <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Clock className="text-primary w-8 h-8 animate-pulse" />
                </div>
                <h3 className="text-3xl font-display font-bold uppercase mb-2">Special Offer!</h3>
                <p className="text-white/70 mb-8">{offerConfig?.message}</p>

                <div className="grid grid-cols-4 gap-2 mb-8">
                  {[
                    { label: "Days", value: timeLeft.days },
                    { label: "Hrs", value: timeLeft.hours },
                    { label: "Min", value: timeLeft.minutes },
                    { label: "Sec", value: timeLeft.seconds }
                  ].map((unit) => (
                    <div key={unit.label} className="bg-white/5 border border-white/10 rounded-lg p-3">
                      <div className="text-2xl font-bold font-display">{String(unit.value).padStart(2, '0')}</div>
                      <div className="text-[10px] uppercase tracking-widest text-white/40">{unit.label}</div>
                    </div>
                  ))}
                </div>

                <Link href="/category/offer">
                  <button 
                    onClick={() => setShowOffer(false)}
                    className="w-full bg-primary hover:bg-red-600 text-white py-4 font-bold uppercase tracking-wider transition-colors rounded-lg"
                  >
                    Grab Offer Now
                  </button>
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
