import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ProductRecommendation {
  name: string;
  sku_id: string;
  main_image: string;
  brand: string;
  price: number | null;
  reason?: string;
  is_main?: boolean;
}

interface ProductCarouselProps {
  recommendations: ProductRecommendation[];
  title?: string;
  onViewDetails?: (skuId: string) => void;
}

export const ProductCarousel = ({ 
  recommendations, 
  title = "Recommended Products",
  onViewDetails
}: ProductCarouselProps) => {
  // Remove duplicates based on sku_id
  const uniqueRecommendations = recommendations.filter((item, index, self) =>
    index === self.findIndex((t) => t.sku_id === item.sku_id)
  );

  if (uniqueRecommendations.length === 0) {
    return null;
  }

  // Separate main product from others
  const mainProduct = uniqueRecommendations.find(item => item.is_main) || uniqueRecommendations[0];
  const otherProducts = uniqueRecommendations.filter(item => item !== mainProduct);

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold text-foreground mb-4">{title}</h3>
      
      {/* Main Product Card - Larger */}
      <Card className="p-6 border-0 shadow-beauty hover:shadow-beauty-hover transition-all duration-300 bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-950/20 dark:to-purple-950/20">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Main Product Image */}
          <div className="md:w-1/3">
            {mainProduct.main_image && (
              <div className="aspect-square overflow-hidden rounded-xl bg-white">
                <img
                  src={mainProduct.main_image}
                  alt={mainProduct.name}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                />
              </div>
            )}
          </div>
          
          {/* Main Product Details */}
          <div className="md:w-2/3 space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <Badge variant="secondary" className="bg-pink-100 text-pink-800 dark:bg-pink-900/50 dark:text-pink-200">
                  <Star className="w-3 h-3 mr-1" />
                  Featured Pick
                </Badge>
                <h4 className="text-xl font-semibold text-foreground line-clamp-2 capitalize">
                  {mainProduct.name}
                </h4>
                <p className="text-lg text-muted-foreground capitalize font-medium">
                  {mainProduct.brand}
                </p>
              </div>
              {mainProduct.price && (
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary">
                    ₹{mainProduct.price}
                  </p>
                </div>
              )}
            </div>
            
            {mainProduct.reason && (
              <p className="text-sm text-muted-foreground bg-white/50 dark:bg-gray-800/50 p-3 rounded-lg">
                ✨ {mainProduct.reason}
              </p>
            )}
            
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                SKU: {mainProduct.sku_id}
              </p>
              <Button 
                className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                onClick={() => onViewDetails?.(mainProduct.sku_id)}
              >
                View Details
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Other Products - Smaller Cards */}
      {otherProducts.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-lg font-medium text-foreground">More Options</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {otherProducts.map((product, index) => (
              <Card 
                key={`${product.sku_id}-${index}`} 
                className="p-4 border-0 shadow-beauty hover:shadow-beauty-hover transition-all duration-300 hover:scale-105 cursor-pointer"
                onClick={() => onViewDetails?.(product.sku_id)}
              >
                <div className="space-y-3">
                  {product.main_image && (
                    <div className="aspect-square overflow-hidden rounded-lg bg-white">
                      <img
                        src={product.main_image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    <h5 className="font-medium text-foreground text-sm line-clamp-2 capitalize">
                      {product.name}
                    </h5>
                    <p className="text-xs text-muted-foreground capitalize">
                      {product.brand}
                    </p>
                    {product.price && (
                      <p className="text-sm font-semibold text-primary">
                        ₹{product.price}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      SKU: {product.sku_id}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
