import { Link } from "wouter";
import { motion } from "framer-motion";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  // Use first image if available, fallback to mainImage, then placeholder
  const displayImage = product.mainImage || "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80";
  const discountedPrice = product.discount > 0 
    ? product.price * (1 - product.discount / 100) 
    : product.price;

  return (
    <Link href={`/product/${product.id}`} className="group block">
      <motion.div 
        whileHover={{ y: -8 }}
        className="bg-card border border-white/10 overflow-hidden relative"
      >
        <div className="aspect-[4/5] overflow-hidden bg-white/5 relative">
          <img 
            src={displayImage} 
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
          {product.discount > 0 && (
            <div className="absolute top-4 right-4 bg-primary text-white text-xs font-bold px-2 py-1 uppercase tracking-wider">
              {product.discount}% OFF
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          <div className="absolute bottom-4 left-4 right-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <span className="inline-block bg-primary text-white text-xs font-bold px-3 py-1 uppercase tracking-wider mb-2">
              View Details
            </span>
          </div>
        </div>
        
        <div className="p-4">
          <p className="text-xs text-primary font-bold uppercase tracking-wider mb-1">
            {product.category}
          </p>
          <h3 className="text-lg font-display font-bold text-white mb-2 truncate group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <div className="flex items-center gap-2">
            <p className="text-xl font-bold text-white">
              ₹{Math.round(discountedPrice).toLocaleString('en-IN')}
            </p>
            {product.discount > 0 && (
              <p className="text-sm text-white/40 line-through">
                ₹{product.price.toLocaleString('en-IN')}
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
