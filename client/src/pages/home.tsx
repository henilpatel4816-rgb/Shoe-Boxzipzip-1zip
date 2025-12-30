import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { useProducts } from "@/hooks/use-products";
import { ProductCard } from "@/components/product-card";

export default function Home() {
  const { data: products, isLoading } = useProducts();
  const latestProducts = products?.slice(0, 8); // Show latest 8

  const categories = [
    { name: "Sneakers", img: "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&q=80" },
    { name: "Formal", img: "https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&q=80" },
    { name: "Sports", img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80" },
    { name: "Sliders", img: "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&q=80" },
    { name: "Crocs", img: "https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&q=80" },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center overflow-hidden">
        {/* Abstract Background */}
        <div className="absolute inset-0 bg-neutral-900">
           <div className="absolute inset-0 opacity-30 bg-[url('https://pixabay.com/get/g65bd1c022469b07a4f068e5e5469d5881c1f21142c41dcb199c621a69ae6c6bfaece13e55eda253ed25432ffbff79635a2d69b2ea67d76414c77a9fa2a88522d_1280.jpg')] bg-cover bg-center mix-blend-overlay"></div>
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
            <p className="text-primary font-bold tracking-widest uppercase mb-4 text-lg">New Collection 2024</p>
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
    </div>
  );
}
