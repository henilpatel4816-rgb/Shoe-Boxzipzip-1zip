import { useParams, useLocation } from "wouter";
import { useProduct } from "@/hooks/use-products";
import { useState } from "react";
import { Loader2, ArrowLeft, Share2, Check, ShoppingBag } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { motion } from "framer-motion";

export default function ProductDetails() {
  const { id } = useParams();
  const [location, setLocation] = useLocation();
  const { data: product, isLoading } = useProduct(Number(id));
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-bold">Product Not Found</h2>
        <button 
          onClick={() => setLocation("/")}
          className="text-primary hover:underline"
        >
          Back to Home
        </button>
      </div>
    );
  }

  // Combine main image and gallery images, limited to 4 thumbnails usually
  const allImages = [product.mainImage, ...product.images].filter(Boolean);
  const currentImage = selectedImage || product.mainImage || "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80";

  // Prepare WhatsApp message
  const whatsappMessage = encodeURIComponent(
    `Hi, I'm interested in buying *${product.name}* (Price: ₹${Math.round(product.discount > 0 ? product.price * (1 - product.discount / 100) : product.price)}). Can you share more details?`
  );
  const whatsappLink = `https://wa.me/919624487284?text=${whatsappMessage}`;

  const discountedPrice = product.discount > 0 
    ? product.price * (1 - product.discount / 100) 
    : product.price;

  return (
    <div className="min-h-screen pt-10 pb-20">
      <div className="container mx-auto px-4">
        {/* Breadcrumb / Back */}
        <button 
          onClick={() => window.history.back()} 
          className="flex items-center gap-2 text-white/50 hover:text-primary mb-8 transition-colors text-sm font-bold uppercase tracking-wider"
        >
          <ArrowLeft size={16} /> Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Image Gallery */}
          <div className="space-y-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="aspect-square bg-card border border-white/10 overflow-hidden relative group"
            >
              <img 
                src={currentImage} 
                alt={product.name} 
                className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500"
              />
              {product.discount > 0 && (
                <div className="absolute top-6 right-6 bg-primary text-white text-sm font-bold px-3 py-1.5 uppercase tracking-wider shadow-lg">
                  {product.discount}% OFF
                </div>
              )}
            </motion.div>
            
            <div className="grid grid-cols-4 gap-4">
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`aspect-square border ${selectedImage === img || (!selectedImage && idx === 0) ? 'border-primary' : 'border-white/10'} bg-card overflow-hidden hover:border-white transition-colors`}
                >
                  <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col h-full justify-center"
          >
            <p className="text-primary font-bold uppercase tracking-widest mb-2">
              {product.category}
            </p>
            <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-6 uppercase leading-tight">
              {product.name}
            </h1>
            
            <div className="mb-8 border-b border-white/10 pb-8">
              <div className="flex items-center gap-4">
                <span className="text-3xl font-bold text-white">
                  ₹{Math.round(discountedPrice).toLocaleString('en-IN')}
                </span>
                {product.discount > 0 && (
                  <span className="text-xl text-white/40 line-through">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
            </div>

            <div className="prose prose-invert prose-p:text-white/70 mb-10 max-w-none">
              <p>{product.description}</p>
            </div>

            <div className="space-y-4 mb-8">
               <div className="flex items-center gap-2 text-sm text-green-400 font-bold uppercase tracking-wider">
                 <Check size={16} /> In Stock
               </div>
               <div className="flex items-center gap-2 text-sm text-white/50 font-bold uppercase tracking-wider">
                 <Check size={16} /> Premium Quality
               </div>
            </div>

            <div className="flex flex-col gap-4 mt-auto">
              <button
                onClick={() => {
                  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
                  const exists = cart.find((item: any) => item.id === product.id);
                  if (!exists) {
                    cart.push(product);
                    localStorage.setItem('cart', JSON.stringify(cart));
                    window.dispatchEvent(new Event('storage'));
                  }
                  setLocation("/cart");
                }}
                className="w-full bg-primary hover:bg-red-600 text-white py-4 flex items-center justify-center gap-3 font-bold text-lg uppercase tracking-wider shadow-lg transition-all"
              >
                <ShoppingBag size={24} /> Add to Cart
              </button>
              <a 
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white py-4 flex items-center justify-center gap-3 font-bold text-lg uppercase tracking-wider shadow-lg shadow-green-900/20 transition-all hover:-translate-y-1"
              >
                <FaWhatsapp size={24} /> Buy on WhatsApp
              </a>
              
              <button 
                 onClick={() => {
                   if (navigator.share) {
                     navigator.share({
                       title: product.name,
                       text: `Check out this ${product.name} on Shoe Box!`,
                       url: window.location.href,
                     }).catch(console.error);
                   }
                 }}
                 className="w-full border border-white/20 hover:bg-white hover:text-black text-white py-4 flex items-center justify-center gap-2 font-bold uppercase tracking-wider transition-colors"
              >
                <Share2 size={20} /> Share Product
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
