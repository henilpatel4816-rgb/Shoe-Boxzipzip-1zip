import { useParams } from "wouter";
import { useProducts } from "@/hooks/use-products";
import { ProductCard } from "@/components/product-card";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

export default function Category() {
  const { name } = useParams();
  const categoryName = name === "all" ? undefined : name;
  const { data: products, isLoading, isError } = useProducts(categoryName);

  return (
    <div className="min-h-screen pt-10 pb-20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-12 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-display font-bold uppercase mb-4"
          >
            {name || "All Products"}
          </motion.h1>
          <div className="w-24 h-1 bg-primary mx-auto"></div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex justify-center py-40">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : isError ? (
          <div className="text-center py-20 text-red-500">
            Failed to load products. Please try again later.
          </div>
        ) : (
          <>
            {products && products.length > 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
              >
                {products.map((product, i) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <div className="text-center py-40">
                <p className="text-white/50 text-xl font-display uppercase tracking-wider">
                  No products found in this category.
                </p>
                <p className="mt-2 text-sm text-white/30">Check back later for new drops.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
