import BeautyAssistant from "@/components/BeautyAssistant";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DEFAULT_CATEGORIES } from "@/constants/appConstants";
import { useToast } from "@/hooks/use-toast";
import { fetchCategories, fetchEnhancedQuestions } from "@/services/services";
import { MessageCircle, Package, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

interface Category {
  name: string;
  image: string;
}

const Categories = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [areCategoriesloading, setAreCategoriesloading] = useState(false);
  const [areQuestionsloading, setIsQuestionsloading] = useState(false);
  const API_URL = import.meta.env.VITE_API_URL;
  // Default categories

  useEffect(() => {
    getCategories();

    // Listen for product details events from within ProductDetails modal
    // const handleViewProductDetails = (event: CustomEvent) => {
    //   const { skuId } = event.detail;
    //   setSelectedProductSku(skuId);
    // };

    // window.addEventListener('viewProductDetails', handleViewProductDetails as EventListener);

    // return () => {
    //   window.removeEventListener('viewProductDetails', handleViewProductDetails as EventListener);
    // };
  }, []);
  const getCategories = async () => {
    setAreCategoriesloading(true);
    try {
      const { categories } = await fetchCategories();
      if (categories && categories.length > 0) {
        setCategories(categories);
      }
    } catch (error) {
      console.log("Using default categories");
    } finally {
      setAreCategoriesloading(false);
    }
  };
  const getEnhancedQuestions = async (category: string) => {
    setIsQuestionsloading(true);
    try {
      const { questions } = await fetchEnhancedQuestions(category);
      navigate("/questions", {
        state: { questions: questions || [], selectedCategory: category },
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load questions. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsQuestionsloading(false);
    }
  };
  const handleCategorySelect = (category: string) => {
    getEnhancedQuestions(category);
  };
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto p-6">
        <Header />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Button
            variant="outline"
            // onClick={() => setStage("chat")}
            className="h-16 flex items-center gap-3"
          >
            <MessageCircle className="h-5 w-5" />
            Custom Chat
          </Button>

          <Button
            variant="outline"
            // onClick={() => setStage("inventory")}
            className="h-16 flex items-center gap-3"
          >
            <Package className="h-5 w-5" />
            Inventory Check
          </Button>

          <Button
            variant="outline"
            // onClick={() => setStage("comparer")}
            className="h-16 flex items-center gap-3"
          >
            <Search className="h-5 w-5" />
            Product Comparison
          </Button>
        </div>

        {/* Categories Stage */}
        <div className="space-y-8 animate-fade-in-up">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-2">
              Choose a Category
            </h2>
            <p className="text-muted-foreground">
              Select the type of product you're looking for
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category, index) => (
              <Card
                key={category.name}
                className="group cursor-pointer border-0 bg-card shadow-beauty hover:shadow-beauty-hover transform hover:scale-105 transition-all duration-300 ease-beauty"
                onClick={() => handleCategorySelect(category.name)}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="p-6 text-center">
                  <div className="mb-4 overflow-hidden rounded-2xl">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-32 object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    {category.name}
                  </h3>
                  <p className="text-muted-foreground">
                    Find your perfect {category.name.toLowerCase()}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Categories;
