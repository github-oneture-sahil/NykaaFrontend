import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, Star, Package, Palette, Sparkles } from 'lucide-react';
import { useState, useEffect } from 'react';

interface ProductDetail {
  name: string;
  sku_id: string;
  brand: string;
  price: number | null;
  main_image: string;
  description?: string;
  ingredients?: string;
  category: string;
  colors: string[];
  finishes: string[];
  shades: string[];
  coverages: string[];
  formulations: string[];
  similar_products: Array<{
    name: string;
    sku_id: string;
    brand: string;
    price: number | null;
    main_image: string;
  }>;
}

interface ProductDetailsProps {
  isOpen: boolean;
  onClose: () => void;
  skuId: string | null;
  storeId: string;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const ProductDetails = ({ isOpen, onClose, skuId, storeId }: ProductDetailsProps) => {
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && skuId) {
      fetchProductDetails();
    }
  }, [isOpen, skuId]);

  const fetchProductDetails = async () => {
    if (!skuId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      console.log('Fetching details for SKU:', skuId);
      
      const response = await fetch(`${API_URL}/product-details`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sku_id: skuId }),
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`Failed to fetch product details: ${response.status}`);
      }

      const data = await response.json();
      console.log('Product details received:', data);
      
      if (data.success && data.product) {
        setProduct(data.product);
      } else {
        throw new Error('Invalid response format');
      }
    } catch (err) {
      console.error('Product details error:', err);
      setError('Failed to load product details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSimilarProductClick = (newSkuId: string) => {
    if (newSkuId !== skuId) {
      // This will trigger useEffect to fetch new details
      window.dispatchEvent(new CustomEvent('viewProductDetails', { detail: { skuId: newSkuId } }));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        {loading && (
          <div className="flex items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        )}

        {error && (
          <div className="text-center p-8">
            <p className="text-red-500">{error}</p>
            <Button onClick={fetchProductDetails} className="mt-4">
              Try Again
            </Button>
          </div>
        )}

        {product && !loading && (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Product Details</DialogTitle>
            </DialogHeader>

            <div className="space-y-6">
              {/* Main Product Section */}
              <Card className="p-6 bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-950/20 dark:to-purple-950/20">
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Product Image */}
                  <div className="space-y-4">
                    {product.main_image && (
                      <div className="aspect-square overflow-hidden rounded-xl bg-white shadow-lg">
                        <img
                          src={product.main_image}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="space-y-4">
                    <div>
                      <Badge variant="secondary" className="mb-2">
                        <Package className="w-3 h-3 mr-1" />
                        {product.category}
                      </Badge>
                      <h1 className="text-2xl font-bold capitalize">{product.name}</h1>
                      <p className="text-lg text-muted-foreground capitalize font-medium">
                        {product.brand}
                      </p>
                    </div>

                    {product.price && product.price > 0 && (
                      <div className="text-3xl font-bold text-primary">
                        ₹{product.price}
                      </div>
                    )}

                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        <strong>SKU:</strong> {product.sku_id}
                      </p>
                    </div>

                    {product.description && product.description.trim() && (
                      <div className="space-y-2">
                        <h3 className="font-semibold flex items-center">
                          <Sparkles className="w-4 h-4 mr-2" />
                          Description
                        </h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {product.description}
                        </p>
                      </div>
                    )}

                    {/* Product Details only - no purchase options */}
                  </div>
                </div>
              </Card>

              {/* Product Attributes */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Colors & Shades */}
                {(product.colors.length > 0 || product.shades.length > 0) && (
                  <Card className="p-4">
                    <h3 className="font-semibold flex items-center mb-3">
                      <Palette className="w-4 h-4 mr-2" />
                      Colors & Shades
                    </h3>
                    <div className="space-y-2">
                      {product.colors.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">Colors:</p>
                          <div className="flex flex-wrap gap-1">
                            {product.colors.map((color, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {color}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {product.shades.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">Shades:</p>
                          <div className="flex flex-wrap gap-1">
                            {product.shades.map((shade, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {shade}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                )}

                {/* Finish & Coverage */}
                {(product.finishes.length > 0 || product.coverages.length > 0 || product.formulations.length > 0) && (
                  <Card className="p-4">
                    <h3 className="font-semibold flex items-center mb-3">
                      <Star className="w-4 h-4 mr-2" />
                      Features
                    </h3>
                    <div className="space-y-2">
                      {product.finishes.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">Finish:</p>
                          <div className="flex flex-wrap gap-1">
                            {product.finishes.map((finish, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {finish}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {product.coverages.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">Coverage:</p>
                          <div className="flex flex-wrap gap-1">
                            {product.coverages.map((coverage, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {coverage}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {product.formulations.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">Formulation:</p>
                          <div className="flex flex-wrap gap-1">
                            {product.formulations.map((formulation, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {formulation}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                )}
              </div>

              {/* Ingredients */}
              {product.ingredients && product.ingredients.trim() && (
                <Card className="p-4">
                  <h3 className="font-semibold mb-3">Ingredients</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {product.ingredients}
                  </p>
                </Card>
              )}

              {/* Similar Products */}
              {product.similar_products.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Similar Products from {product.brand}</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {product.similar_products.map((similar, index) => (
                      <Card 
                        key={index} 
                        className="p-3 cursor-pointer hover:shadow-beauty-hover transition-all duration-300 hover:scale-105"
                        onClick={() => handleSimilarProductClick(similar.sku_id)}
                      >
                        <div className="space-y-2">
                          {similar.main_image && (
                            <div className="aspect-square overflow-hidden rounded-lg bg-white">
                              <img
                                src={similar.main_image}
                                alt={similar.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                          <div>
                            <h4 className="font-medium text-sm line-clamp-2 capitalize">
                              {similar.name}
                            </h4>
                            {similar.price && similar.price > 0 && (
                              <p className="text-sm font-semibold text-primary">
                                ₹{similar.price}
                              </p>
                            )}
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
