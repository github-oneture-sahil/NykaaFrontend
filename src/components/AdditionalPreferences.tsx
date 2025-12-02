import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { X, ArrowRight } from 'lucide-react';

interface AdditionalPreferencesProps {
  onPreferencesChange: (preferences: Record<string, any>) => void;
  onContinue: () => void;
  currentPreferences?: Record<string, any>;
}

export const AdditionalPreferences: React.FC<AdditionalPreferencesProps> = ({
  onPreferencesChange,
  onContinue,
  currentPreferences = {}
}) => {
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(
    currentPreferences.features || []
  );
  const [priceRange, setPriceRange] = useState({
    min: currentPreferences.priceMin || 0,
    max: currentPreferences.priceMax || 100
  });

  const availableFeatures = [
    'benefit', 'color', 'coverage', 'finish', 'formulation', 'fragrance',
    'gender', 'hairtype', 'meta_keyword', 'preference', 'shade', 'skintone'
  ];

  const handleFeatureToggle = (feature: string) => {
    let newFeatures;
    if (selectedFeatures.includes(feature)) {
      newFeatures = selectedFeatures.filter(f => f !== feature);
    } else {
      newFeatures = [...selectedFeatures, feature];
    }
    setSelectedFeatures(newFeatures);
    
    const newPreferences = {
      ...currentPreferences,
      features: newFeatures,
      priceMin: priceRange.min,
      priceMax: priceRange.max
    };
    onPreferencesChange(newPreferences);
  };

  const handlePriceChange = (type: 'min' | 'max', value: number) => {
    const newRange = { ...priceRange, [type]: value };
    setPriceRange(newRange);
    
    const newPreferences = {
      ...currentPreferences,
      features: selectedFeatures,
      priceMin: newRange.min,
      priceMax: newRange.max
    };
    onPreferencesChange(newPreferences);
  };

  const removeFeature = (feature: string) => {
    const newFeatures = selectedFeatures.filter(f => f !== feature);
    setSelectedFeatures(newFeatures);
    
    const newPreferences = {
      ...currentPreferences,
      features: newFeatures,
      priceMin: priceRange.min,
      priceMax: priceRange.max
    };
    onPreferencesChange(newPreferences);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <Card className="p-8 border-0 shadow-beauty">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-semibold text-foreground mb-2">
            Additional Preferences (Optional)
          </h2>
          <p className="text-muted-foreground text-lg">
            Select specific features you're looking for:
          </p>
        </div>

        {/* Selected Features Display */}
        {selectedFeatures.length > 0 && (
          <div className="mb-6">
            <Label className="text-sm text-muted-foreground mb-3 block">
              Selected Features ({selectedFeatures.length}):
            </Label>
            <div className="flex flex-wrap gap-2">
              {selectedFeatures.map((feature, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-2 px-3 py-1">
                  {feature}
                  <X 
                    className="h-3 w-3 cursor-pointer hover:text-destructive" 
                    onClick={() => removeFeature(feature)}
                  />
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Feature Selection Grid */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {availableFeatures.map((feature, index) => {
            const isSelected = selectedFeatures.includes(feature);
            return (
              <Button
                key={index}
                variant={isSelected ? "default" : "outline"}
                onClick={() => handleFeatureToggle(feature)}
                className={`h-16 text-center capitalize transition-all duration-200 ${
                  isSelected ? 'ring-2 ring-primary/20' : ''
                }`}
              >
                {feature}
              </Button>
            );
          })}
        </div>

        {/* Price Range Section */}
        <div className="border-t pt-6">
          <h3 className="text-xl font-semibold text-foreground mb-4">Price Range:</h3>
          
          <div className="grid grid-cols-2 gap-6">
            <div>
              <Label htmlFor="min-price" className="text-muted-foreground">Min Price ($)</Label>
              <Input
                id="min-price"
                type="number"
                value={priceRange.min}
                onChange={(e) => handlePriceChange('min', parseInt(e.target.value) || 0)}
                placeholder="0"
                className="mt-2 h-14 text-lg"
              />
            </div>
            <div>
              <Label htmlFor="max-price" className="text-muted-foreground">Max Price ($)</Label>
              <Input
                id="max-price"
                type="number"
                value={priceRange.max}
                onChange={(e) => handlePriceChange('max', parseInt(e.target.value) || 100)}
                placeholder="100"
                className="mt-2 h-14 text-lg"
              />
            </div>
          </div>
          
          <div className="mt-4 p-4 bg-secondary/20 rounded-lg">
            <p className="text-sm text-muted-foreground">
              Selected range: <span className="font-medium">${priceRange.min} - ${priceRange.max}</span>
            </p>
          </div>
        </div>

        {/* Continue Button */}
        <div className="mt-8 text-center">
          <Button 
            onClick={onContinue}
            size="lg"
            className="px-8 py-4 text-lg font-semibold"
          >
            Continue to Recommendations
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </Card>
    </div>
  );
};