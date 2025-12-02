import { EnhancedQuestion } from "@/components/EnhancedQuestion";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useAppContext } from "@/configuration/AppContext";
import { useToast } from "@/hooks/use-toast";
import { fetchEnhancedRecommendation } from "@/services/services";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export const Questions = () => {
  const location = useLocation();
  const { selectedCategory, questions } = location.state;
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>(
    {}
  );
  const [customQuery, setCustomQuery] = useState("");
  const hasEnoughAnswers = Object.keys(selectedAnswers).length >= 1;
  const { storeId } = useAppContext();
  const [areRecommendationsLoading, setAreRecommendationsLoading] =
    useState<boolean>(false);
  const getEnhancedRecommendation = async () => {
    setAreRecommendationsLoading(true);
    try {
      const customFilters: Record<string, string> = {};

      // Handle price range from answers
      if (selectedAnswers.price_min) {
        customFilters.priceMin = selectedAnswers.price_min;
      }
      if (selectedAnswers.price_max) {
        customFilters.priceMax = selectedAnswers.price_max;
      }

      // Handle custom attribute
      if (
        selectedAnswers.custom_attribute &&
        selectedAnswers.custom_attribute.trim()
      ) {
        customFilters.custom_search = selectedAnswers.custom_attribute;
      }

      // Add custom query from text area
      if (customQuery.trim()) {
        customFilters.custom_query = customQuery.trim();
      }

      //   console.log("Selected answers before processing:", selectedAnswers);
      //   console.log("Custom query:", customQuery);
      //   console.log(
      //     "Price min:",
      //     selectedAnswers.price_min,
      //     "Type:",
      //     typeof selectedAnswers.price_min
      //   );
      //   console.log(
      //     "Price max:",
      //     selectedAnswers.price_max,
      //     "Type:",
      //     typeof selectedAnswers.price_max
      //   );

      //   console.log("Sending request:", {
      //     category: selectedCategory,
      //     selected_answers: selectedAnswers,
      //     custom_filters:
      //       Object.keys(customFilters).length > 0 ? customFilters : null,
      //     textual_input: customQuery.trim() || null,
      //   })
      const recommendationsResponse = await fetchEnhancedRecommendation(
        selectedCategory,
        selectedAnswers,
        customFilters,
        customQuery,
        storeId
      );
      navigate("/recommendations", {
        state: {
          recommendation: recommendationsResponse.recommendation,
          currentRecommendation: recommendationsResponse.recommendation,
          furtherRecommendations:
            recommendationsResponse.further_recommendations || [],
          recommendationMessage: recommendationsResponse.message || "",
        },
      });

      // Show message if it's not an exact match or fallback was used
      if (recommendationsResponse.message) {
        toast({
          title: "Information",
          description: recommendationsResponse.message,
          variant: "default",
        });
      }

      //   setStage("recommendation");
    } catch (error) {
      console.error("Recommendation error:", error);
      toast({
        title: "Error",
        description: "Failed to get recommendation. Please try again.",
        variant: "destructive",
      });
    } finally {
      setAreRecommendationsLoading(false);
    }
  };
  const handleEnhancedAnswerChange = (attribute: string, value) => {
    console.log(`Setting ${attribute} to:`, value);
    setSelectedAnswers((prev) => ({
      ...prev,
      [attribute]: value,
    }));
  };
  function handleStartOver() {
    navigate("/");
  }
  return (
    <div className="min-h-screen bg-background p-6">
      <Header />
      <div className="space-y-8 animate-fade-in-up">
        <Button variant="outline" onClick={handleStartOver} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Categories
        </Button>

        <div className="text-center mb-8">
          <h2 className="text-3xl font-semibold text-foreground mb-2">
            {selectedCategory} Preferences
          </h2>
          <p className="text-muted-foreground">
            Answer a few questions to get personalized recommendations
          </p>
        </div>

        <div className="space-y-8">
          {questions.map((question, qIndex) => (
            <EnhancedQuestion
              key={qIndex}
              facet={question.facet}
              prompt={question.prompt}
              options={question.values}
              has_custom_facet
              selectedAnswers={selectedAnswers}
              onAnswerChange={handleEnhancedAnswerChange}
            />
          ))}
        </div>

        {/* Progress indicator */}
        <div className="text-center mb-4">
          <p className="text-sm text-muted-foreground">
            Answered: {Object.keys(selectedAnswers).length} of{" "}
            {questions.length} questions
          </p>
        </div>

        {/* Custom Query Section */}
        <Card className="p-6 border-0 shadow-beauty">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Additional Requirements (Optional)
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            Have specific requirements or preferences not covered above?
            Describe them here and our AI will consider them in your
            recommendations.
          </p>
          <Textarea
            value={customQuery}
            onChange={(e) => setCustomQuery(e.target.value)}
            placeholder="e.g., 'I prefer cruelty-free products with natural ingredients' or 'Looking for long-lasting formula for oily skin' or 'Need something suitable for sensitive eyes'..."
            className="min-h-[100px] resize-none"
            maxLength={500}
          />
          {customQuery && (
            <div className="mt-2 text-xs text-muted-foreground text-right">
              {customQuery.length}/500 characters
            </div>
          )}
        </Card>

        {/* Enhanced Progress Button */}
        {hasEnoughAnswers && (
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/95 backdrop-blur-sm border-t">
            <div className="max-w-4xl mx-auto">
              <Button
                onClick={getEnhancedRecommendation}
                className="w-full h-14 text-lg font-semibold shadow-beauty-hover"
                size="lg"
              >
                Get My Recommendation ✨
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
