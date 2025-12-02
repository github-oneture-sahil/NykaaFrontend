import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Settings, TrendingUp, MessageCircle, Loader2 } from 'lucide-react';
import { RecommendationCarousel } from './RecommendationCarousel';

interface Recommendation {
  name: string;
  price: number | null;
  score: number;
  sku_id: string;
  main_image: string;
  brand: string;
}

interface FurtherRecommendation {
  name: string;
  sku_id: string;
  main_image: string;
  brand: string;
  price: number | null;
  reason: string;
}

interface RecommendationResultProps {
  recommendation: Recommendation;
  furtherRecommendations: FurtherRecommendation[];
  questionsLength: number;
  onStartOver: () => void;
  onBackToPreferences?: () => void; // New prop
  onUpsell?: (sku: string) => void; // New prop for upselling
  onViewDetails?: (sku: string) => void; // New prop for viewing details
  onPassToChat?: () => void; // New prop for passing to chat
  isPassingToChat?: boolean; // New prop for loading state
  message?: string; // New prop for displaying alternative messages
}

export const RecommendationResult = ({
  recommendation,
  furtherRecommendations,
  questionsLength,
  onStartOver,
  onBackToPreferences,
  onUpsell,
  onViewDetails,
  onPassToChat,
  isPassingToChat,
  message,
}: RecommendationResultProps) => {
  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Navigation Buttons */}
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          onClick={onStartOver}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Start Over
        </Button>
        
        {onBackToPreferences && (
          <Button
            variant="outline"
            onClick={onBackToPreferences}
            className="bg-blue-50 hover:bg-blue-100 border-blue-200"
          >
            <Settings className="w-4 h-4 mr-2" />
            Back to Preferences
          </Button>
        )}
        
        {onUpsell && (
          <Button
            variant="outline"
            onClick={() => onUpsell(recommendation.sku_id)}
            className="bg-green-50 hover:bg-green-100 border-green-200"
          >
            <TrendingUp className="w-4 h-4 mr-2" />
            View Premium Options
          </Button>
        )}
        
        {onPassToChat && (
          <Button
            variant="outline"
            onClick={onPassToChat}
            disabled={isPassingToChat}
            className="bg-purple-50 hover:bg-purple-100 border-purple-200"
          >
            {isPassingToChat ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <MessageCircle className="w-4 h-4 mr-2" />
            )}
            Ask AI Assistant
          </Button>
        )}
      </div>

      {/* Message for alternatives or fallback */}
      {message && (
        <Card className="p-4 bg-yellow-50 border-yellow-200 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
              <span className="text-yellow-600">ℹ️</span>
            </div>
            <p className="text-yellow-800 font-medium">{message}</p>
          </div>
        </Card>
      )}

      {/* Primary Recommendation */}
      <div className="text-center">
        <Card className="max-w-2xl mx-auto p-8 border-0 shadow-beauty-hover">
          <div className="mb-6">
            <div className="w-20 h-20 bg-beauty-gradient rounded-full mx-auto mb-4 flex items-center justify-center">
              <span className="text-3xl">✨</span>
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Perfect Match Found!
            </h2>
          </div>

          <div className="space-y-6">
            {/* Product Image */}
            <div className="w-48 h-48 mx-auto overflow-hidden rounded-2xl shadow-beauty">
              <img
                src={recommendation.main_image}
                alt={recommendation.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Product Details */}
            <div className="space-y-3">
              <h3 className="text-xl font-semibold text-primary capitalize">
                {recommendation.name}
              </h3>
              
              <p className="text-lg font-medium text-muted-foreground capitalize">
                {recommendation.brand}
              </p>
              
              {recommendation.price && (
                <p className="text-lg font-semibold text-foreground">
                  ₹{recommendation.price}
                </p>
              )}
            </div>

            
            {/* View Details Button */}
            {onViewDetails && (
              <Button 
                onClick={() => onViewDetails(recommendation.sku_id)}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                size="lg"
              >
                View Full Details
              </Button>
            )}
          </div>
        </Card>
      </div>

      {/* Further Recommendations Carousel */}
      {furtherRecommendations.length > 0 && (
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="text-2xl font-semibold text-foreground mb-2">
              More Options for You
            </h3>
            <p className="text-muted-foreground">
              Explore similar products that match your preferences
            </p>
          </div>
          
          <RecommendationCarousel 
            recommendations={furtherRecommendations} 
            onViewDetails={onViewDetails}
          />
        </div>
      )}

      {/* Enhanced Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button 
          onClick={onStartOver}
          variant="outline"
          className="px-6 py-3"
          size="lg"
        >
          Find Different Product
        </Button>
        
        {onBackToPreferences && (
          <Button 
            onClick={onBackToPreferences}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700"
            size="lg"
          >
            <Settings className="w-4 h-4 mr-2" />
            Adjust Preferences
          </Button>
        )}
        
        {onUpsell && (
          <Button 
            onClick={() => onUpsell(recommendation.sku_id)}
            className="px-6 py-3 bg-green-600 hover:bg-green-700"
            size="lg"
          >
            <TrendingUp className="w-4 h-4 mr-2" />
            Premium Upgrades
          </Button>
        )}
      </div>
    </div>
  );
};