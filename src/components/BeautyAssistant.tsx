import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft } from "lucide-react";
import { RecommendationResult } from "./RecommendationResult";
import { ProductCarousel } from "./ProductCarousel";
import { ProductDetails } from "./ProductDetails";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import InputWithCamera from "./InputWithCamera";

import { EnhancedQuestion } from "./EnhancedQuestion";
import { useRef } from "react";

interface Question {
  attribute: string;
  question: string;
  options: string[];
}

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

interface ApiResponse {
  recommendation: Recommendation;
  further_recommendations: FurtherRecommendation[];
}

interface InventoryResult {
  sku: string;
  name: string;
  is_in_stock: number;
  quantity: number;
  mrp: number;
  brand: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  hasProducts?: boolean;
}

interface ChatProduct {
  name: string;
  sku_id: string;
  main_image: string;
  brand: string;
  price: number | null;
  reason?: string;
  is_main?: boolean;
}

interface QuestionOption {
  value: string;
  label: string;
  selected: boolean;
}

interface EnhancedQuestionType {
  attribute: string;
  question: string;
  question_type: string;
  options: QuestionOption[];
  allow_multiple?: boolean;
  is_price_range?: boolean;
  min_value?: number;
  max_value?: number;
  placeholder?: string;
}

interface UpsellProduct {
  name: string;
  sku_id: string;
  brand: string;
  price: number;
  main_image: string;
  reason: string;
  price_increase_percentage: number;
}

// Remove 'additional_preferences' from Stage type
type Stage =
  | "categories"
  | "questions"
  | "recommendation"
  | "chat"
  | "inventory"
  | "comparer"
  | "upsell";

const BeautyAssistant = () => {
  // Audio recording state using RecordRTC
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<any>(null);

  // Dynamically load RecordRTC for wav support
  const loadRecordRTC = async () => {
    if (!(window as any).RecordRTC) {
      const RecordRTC = (await import("recordrtc")).default;
      (window as any).RecordRTC = RecordRTC;
    }
    return (window as any).RecordRTC;
  };

  // Product comparison voice recording functions
  const startCompareRecording1 = async () => {
    try {
      const RecordRTC = await loadRecordRTC();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      compareStreamRef1.current = stream;
      const recorder = new RecordRTC(stream, {
        type: "audio",
        mimeType: "audio/wav",
        recorderType: RecordRTC.StereoAudioRecorder,
        desiredSampRate: 16000,
      });
      compareRecorderRef1.current = recorder;
      recorder.startRecording();
      setIsCompareRecording1(true);
    } catch (err) {
      toast({
        title: "Error",
        description: "Could not access microphone.",
        variant: "destructive",
      });
    }
  };

  const stopCompareRecording1 = async () => {
    if (compareRecorderRef1.current && isCompareRecording1) {
      await compareRecorderRef1.current.stopRecording(async () => {
        const blob = compareRecorderRef1.current.getBlob();
        if (compareStreamRef1.current) {
          compareStreamRef1.current
            .getTracks()
            .forEach((track) => track.stop());
          compareStreamRef1.current = null;
        }
        setIsCompareRecording1(false);
        setCompareProduct1IsVoice(true);
        await handleCompareVoiceSend(blob, 1);
      });
    }
  };

  const startCompareRecording2 = async () => {
    try {
      const RecordRTC = await loadRecordRTC();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      compareStreamRef2.current = stream;
      const recorder = new RecordRTC(stream, {
        type: "audio",
        mimeType: "audio/wav",
        recorderType: RecordRTC.StereoAudioRecorder,
        desiredSampRate: 16000,
      });
      compareRecorderRef2.current = recorder;
      recorder.startRecording();
      setIsCompareRecording2(true);
    } catch (err) {
      toast({
        title: "Error",
        description: "Could not access microphone.",
        variant: "destructive",
      });
    }
  };

  const stopCompareRecording2 = async () => {
    if (compareRecorderRef2.current && isCompareRecording2) {
      await compareRecorderRef2.current.stopRecording(async () => {
        const blob = compareRecorderRef2.current.getBlob();
        if (compareStreamRef2.current) {
          compareStreamRef2.current
            .getTracks()
            .forEach((track) => track.stop());
          compareStreamRef2.current = null;
        }
        setIsCompareRecording2(false);
        setCompareProduct2IsVoice(true);
        await handleCompareVoiceSend(blob, 2);
      });
    }
  };

  // Handle compare voice send
  const handleCompareVoiceSend = async (blob: Blob, productNum: 1 | 2) => {
    setIsComparerLoading(true);
    try {
      const formData = new FormData();
      formData.append("audio", blob, "audio.wav");
      formData.append("store_id", storeId);
      const response = await fetch(`${API_URL}/compare-voice`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok)
        throw new Error("Failed to get voice comparison response");

      const data = await response.json();
      if (data.transcript) {
        console.log(
          `Compare product ${productNum} transcript:`,
          data.transcript
        );
        if (productNum === 1) {
          setCompareProduct1(data.transcript);
        } else {
          setCompareProduct2(data.transcript);
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: `Voice recognition failed for product ${productNum}.`,
        variant: "destructive",
      });
    } finally {
      setIsComparerLoading(false);
    }
  };

  // Start recording audio as wav
  const startRecording = async () => {
    try {
      const RecordRTC = await loadRecordRTC();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new RecordRTC(stream, {
        type: "audio",
        mimeType: "audio/wav",
        recorderType: RecordRTC.StereoAudioRecorder,
        desiredSampRate: 16000,
      });
      recorderRef.current = recorder;
      recorder.startRecording();
      setIsRecording(true);
    } catch (err) {
      toast({
        title: "Error",
        description: "Could not access microphone.",
        variant: "destructive",
      });
    }
  };

  // Stop recording and get wav blob
  const stopRecording = async () => {
    if (recorderRef.current && isRecording) {
      await recorderRef.current.stopRecording(() => {
        const blob = recorderRef.current.getBlob();
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        handleAudioSend(blob);
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
        }
      });
      setIsRecording(false);
    }
  };

  // Send audio to backend
  const handleAudioSend = async (blob: Blob) => {
    setIsChatLoading(true);
    try {
      const formData = new FormData();
      formData.append("audio", blob, "audio.wav");
      formData.append("store_id", storeId);
      const response = await fetch(`${API_URL}/audio-chat`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("Failed to get audio chat response");
      const data = await response.json();

      // Prefer chat_response.response, then transcript, then message, then fallback
      let content = "";
      if (data.chat_response && data.chat_response.response) {
        content = data.chat_response.response;
      } else if (data.transcript) {
        content = data.transcript;
      } else if (data.message) {
        content = data.message;
      } else {
        content = "Sorry, could not process audio.";
      }

      // Print transcript to console for debugging
      if (data.transcript) {
        console.log("Transcript:", data.transcript);
      }

      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content,
          hasProducts:
            (data.chat_response && data.chat_response.has_products) ||
            data.has_products ||
            false,
        },
      ]);

      // Product recommendations from chat_response
      const products =
        (data.chat_response &&
          (data.chat_response.matched_products?.length
            ? data.chat_response.matched_products
            : data.chat_response.carousel_products)) ||
        [];
      if (products.length > 0) {
        setChatRecommendations(products);
      } else {
        setChatRecommendations([]);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Audio chat failed.",
        variant: "destructive",
      });
    } finally {
      setIsChatLoading(false);
    }
  };
  const [stage, setStage] = useState<Stage>("categories");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [questions, setQuestions] = useState<Question[]>([]);

  const [recommendation, setRecommendation] = useState<Recommendation | null>(
    null
  );
  const [furtherRecommendations, setFurtherRecommendations] = useState<
    FurtherRecommendation[]
  >([]);
  const [loading, setLoading] = useState(false);

  // Settings
  const [storeId, setStoreId] = useState<string>("WH001");

  // Chat
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatRecommendations, setChatRecommendations] = useState<ChatProduct[]>(
    []
  );

  // Inventory
  const [inventoryInput, setInventoryInput] = useState("");
  const [inventoryResults, setInventoryResults] = useState<InventoryResult[]>(
    []
  );
  const [isInventoryLoading, setIsInventoryLoading] = useState(false);
  const [isInventoryRecording, setIsInventoryRecording] = useState(false);
  const [existingProdSelected, setExistingProdSelected] = useState(false);
  const inventoryRecorderRef = useRef<any>(null);
  const inventoryStreamRef = useRef<MediaStream | null>(null);

  // Product comparison voice
  const [isCompareRecording1, setIsCompareRecording1] = useState(false);
  const [isCompareRecording2, setIsCompareRecording2] = useState(false);
  const compareRecorderRef1 = useRef<any>(null);
  const compareRecorderRef2 = useRef<any>(null);
  const compareStreamRef1 = useRef<MediaStream | null>(null);
  const compareStreamRef2 = useRef<MediaStream | null>(null);

  // Additional custom query for LLM
  const [compareProduct1, setCompareProduct1] = useState("");
  const [compareProduct2, setCompareProduct2] = useState("");
  const [compareProduct1IsVoice, setCompareProduct1IsVoice] = useState(false);
  const [compareProduct2IsVoice, setCompareProduct2IsVoice] = useState(false);
  const [comparisonResult, setComparisonResult] = useState<any>(null);
  const [isComparerLoading, setIsComparerLoading] = useState(false);

  // New state variables
  const [enhancedQuestions, setEnhancedQuestions] = useState<
    EnhancedQuestionType[]
  >([]);
  const [upsellProducts, setUpsellProducts] = useState<UpsellProduct[]>([]);
  const [currentRecommendation, setCurrentRecommendation] =
    useState<Recommendation | null>(null);
  const [recommendationMessage, setRecommendationMessage] =
    useState<string>("");

  // Product Details Modal
  const [isProductDetailsOpen, setIsProductDetailsOpen] = useState(false);
  const [selectedProductSku, setSelectedProductSku] = useState<string | null>(
    null
  );

  // Chat enhancement for recommendations
  const [isPassingToChat, setIsPassingToChat] = useState(false);

  const { toast } = useToast();

  // Replace the hardcoded NGROK_URL with environment variable
  const API_URL = import.meta.env.VITE_API_URL;

  // Enhanced recommendation fetch with custom filters

  // Upselling function
  const handleUpsell = async (baseSku: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/upsell`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          base_product_sku: baseSku,
          budget_increase_percentage: 20,
          store_id: storeId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch upsell recommendations");
      }

      const data = await response.json();
      setUpsellProducts(data.upsell_recommendations || []);
      setStage("upsell");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get premium recommendations. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChatSubmit = async () => {
    if (!chatInput.trim()) return;

    const userMessage = chatInput;
    setChatInput("");
    setIsChatLoading(true);

    // Add user message
    setChatMessages((prev) => [
      ...prev,
      { role: "user", content: userMessage },
    ]);

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          store_id: storeId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get chat response");
      }

      const data = await response.json();

      console.log("Chat response data:", data); // Add debug logging

      // Add assistant response
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data.response ||
            data.message ||
            "I'm sorry, I couldn't process that request.",
          hasProducts: data.has_products || false,
        },
      ]);

      // Store recommendations for carousel display
      if (data.matched_products && data.matched_products.length > 0) {
        console.log("Setting chat recommendations:", data.matched_products); // Add debug logging
        setChatRecommendations(data.matched_products);
      } else if (data.carousel_products && data.carousel_products.length > 0) {
        console.log(
          "Setting chat recommendations from carousel_products:",
          data.carousel_products
        ); // Add debug logging
        setChatRecommendations(data.carousel_products);
      } else {
        setChatRecommendations([]);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get chat response. Please try again.",
        variant: "destructive",
      });
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I'm sorry, I encountered an error. Please try again.",
          hasProducts: false,
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleInventoryCheck = async () => {
    if (!inventoryInput.trim()) return;
    setIsInventoryLoading(true);
    try {
      const response = await fetch(`${API_URL}/inventory`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_name: inventoryInput,
          main_store_id: storeId,
          nearby_store_ids: [],
        }),
      });
      if (!response.ok) {
        throw new Error("Failed to check inventory");
      }
      const data = await response.json();
      setInventoryResults(data.results || []);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to check inventory. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsInventoryLoading(false);
    }
  };

  // Inventory voice recording
  const startInventoryRecording = async () => {
    try {
      const RecordRTC = await loadRecordRTC();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      inventoryStreamRef.current = stream;
      const recorder = new RecordRTC(stream, {
        type: "audio",
        mimeType: "audio/wav",
        recorderType: RecordRTC.StereoAudioRecorder,
        desiredSampRate: 16000,
      });
      inventoryRecorderRef.current = recorder;
      recorder.startRecording();
      setIsInventoryRecording(true);
    } catch (err) {
      toast({
        title: "Error",
        description: "Could not access microphone.",
        variant: "destructive",
      });
    }
  };
  const stopInventoryRecording = async () => {
    if (inventoryRecorderRef.current && isInventoryRecording) {
      await inventoryRecorderRef.current.stopRecording(async () => {
        const blob = inventoryRecorderRef.current.getBlob();
        if (inventoryStreamRef.current) {
          inventoryStreamRef.current
            .getTracks()
            .forEach((track) => track.stop());
        }
        setIsInventoryRecording(false);
        await handleInventoryVoiceSend(blob);
      });
    }
  };
  const handleInventoryVoiceSend = async (blob: Blob) => {
    setIsInventoryLoading(true);
    try {
      const formData = new FormData();
      formData.append("audio", blob, "audio.wav");
      formData.append("store_id", storeId);
      const response = await fetch(`${API_URL}/inventory-voice`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok)
        throw new Error("Failed to get inventory voice response");
      const data = await response.json();
      if (data.transcript) {
        setInventoryInput(data.transcript);
        console.log("Inventory transcript:", data.transcript);
      }
      setInventoryResults(data.results || []);
    } catch (error) {
      toast({
        title: "Error",
        description: "Inventory voice failed.",
        variant: "destructive",
      });
    } finally {
      setIsInventoryLoading(false);
    }
  };

  const handleComparer = async () => {
    if (!compareProduct1.trim() || !compareProduct2.trim()) return;
    setIsComparerLoading(true);
    try {
      let endpoint = `${API_URL}/compare`;
      if (compareProduct1IsVoice || compareProduct2IsVoice) {
        endpoint = `${API_URL}/compare-voice-dual`;
      }
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product1: compareProduct1,
          product2: compareProduct2,
          store_id: storeId,
        }),
      });
      if (!response.ok) {
        throw new Error("Failed to compare products");
      }
      const data = await response.json();
      setComparisonResult(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to compare products. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsComparerLoading(false);
      setCompareProduct1IsVoice(false);
      setCompareProduct2IsVoice(false);
    }
  };

  // New function to pass recommendation to chat
  const passRecommendationToChat = async (
    recommendation: Recommendation,
    alternatives?: FurtherRecommendation[],
    premiumOptions?: any[]
  ) => {
    try {
      setIsPassingToChat(true);

      const response = await fetch(`${API_URL}/recommendation-to-chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recommended_product: {
            name: recommendation.name,
            sku_id: recommendation.sku_id,
            brand: recommendation.brand,
            price: recommendation.price,
            main_image: recommendation.main_image,
          },
          alternatives: alternatives || furtherRecommendations,
          premium_options: premiumOptions || [],
          store_id: storeId,
          context_message:
            "I'd like to know more about this recommendation and explore alternatives",
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to pass recommendation to chat");
      }

      const result = await response.json();

      // Add AI analysis to chat messages
      const newMessages: ChatMessage[] = [
        {
          role: "assistant",
          content:
            result.recommendation_analysis ||
            result.context_message ||
            "I've added your recommendation to our conversation. Feel free to ask me about it!",
          hasProducts: true,
        },
      ];

      setChatMessages(newMessages);
      setChatRecommendations([
        { ...recommendation, is_main: true, reason: "Main recommendation" },
        ...(alternatives || furtherRecommendations).map((alt) => ({
          ...alt,
          is_main: false,
        })),
      ]);

      // Switch to chat stage
      setStage("chat");

      toast({
        title: "Recommendation Added to Chat",
        description:
          "Your recommendation has been passed to the AI assistant. You can now ask questions about it!",
      });
    } catch (error) {
      console.error("Error passing recommendation to chat:", error);
      toast({
        title: "Error",
        description: "Failed to pass recommendation to chat. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsPassingToChat(false);
    }
  };

  // Enhanced answer handler for multiple selection support

  // Back to preferences function (now goes back to questions)
  const backToPreferences = () => {
    setStage("questions");
  };

  // Update category select handler

  const startOver = () => {
    setStage("categories");
    setSelectedCategory("");
    setQuestions([]);
    // setSelectedAnswers({});
    setRecommendation(null);
    setFurtherRecommendations([]);
    setChatMessages([]);
    setChatRecommendations([]);
    setInventoryResults([]);
    setCompareProduct1("");
    setCompareProduct2("");
    setComparisonResult(null);
    setEnhancedQuestions([]);
    setUpsellProducts([]);
    setCurrentRecommendation(null);
    setRecommendationMessage("");
    setIsProductDetailsOpen(false);
    setSelectedProductSku(null);
    // setCustomQuery(""); // Reset custom query
  };

  const handleViewProductDetails = (skuId: string) => {
    setSelectedProductSku(skuId);
    setIsProductDetailsOpen(true);
  };

  if (loading && stage !== "chat" && stage !== "inventory") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-lg font-medium text-muted-foreground">
            {stage === "categories"
              ? "Loading questions..."
              : "Getting your recommendation..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto p-6">
        {/* Enhanced Recommendation Stage */}
        {stage === "recommendation" && recommendation && (
          <RecommendationResult
            recommendation={recommendation}
            furtherRecommendations={furtherRecommendations}
            questionsLength={enhancedQuestions.length}
            onStartOver={startOver}
            onBackToPreferences={backToPreferences}
            onUpsell={handleUpsell}
            onViewDetails={handleViewProductDetails}
            onPassToChat={() =>
              passRecommendationToChat(recommendation, furtherRecommendations)
            }
            isPassingToChat={isPassingToChat}
            message={recommendationMessage}
          />
        )}

        {/* Upsell Stage */}
        {stage === "upsell" && (
          <div className="space-y-8 animate-fade-in-up">
            <Button
              variant="outline"
              onClick={() => setStage("recommendation")}
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Recommendation
            </Button>

            <div className="text-center mb-8">
              <h2 className="text-3xl font-semibold text-foreground mb-2">
                Premium Upgrades
              </h2>
              <p className="text-muted-foreground">
                Discover enhanced options with premium features
              </p>
            </div>

            {upsellProducts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {upsellProducts.map((product, index) => (
                  <Card
                    key={index}
                    className="p-6 border-0 shadow-beauty hover:shadow-beauty-hover transition-all duration-300"
                  >
                    <div className="space-y-4">
                      <div className="w-full h-48 overflow-hidden rounded-lg">
                        <img
                          src={product.main_image}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-lg font-semibold text-foreground line-clamp-2">
                          {product.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {product.brand}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-xl font-bold text-green-600">
                            ₹{product.price}
                          </span>
                          <span className="text-sm text-green-600 bg-green-50 px-2 py-1 rounded">
                            +{product.price_increase_percentage}%
                          </span>
                        </div>
                        <p className="text-sm text-blue-600 bg-blue-50 p-2 rounded">
                          {product.reason}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  No premium upgrades available for this product.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Chat Stage */}
        {stage === "chat" && (
          <div className="space-y-6 animate-fade-in-up">
            <Button variant="outline" onClick={startOver} className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>

            <Card className="p-6 border-0 shadow-beauty">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Custom Beauty Chat
              </h2>
              <p className="text-muted-foreground mb-6">
                Ask me anything about beauty products and get personalized
                recommendations
              </p>

              {/* Chat Messages */}
              <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                {chatMessages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[80%] p-3 rounded-lg ${
                        message.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground"
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                ))}
                {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-secondary text-secondary-foreground p-3 rounded-lg">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  </div>
                )}
              </div>

              {/* Enhanced Product Carousel Display */}
              {chatRecommendations.length > 0 && (
                <div className="mb-6">
                  <ProductCarousel
                    recommendations={chatRecommendations}
                    title="Your Perfect Matches"
                    onViewDetails={handleViewProductDetails}
                  />
                </div>
              )}

              {/* Chat Input */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Textarea
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask about any beauty product..."
                    className="pr-14"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleChatSubmit();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="absolute right-2 top-3 p-2 rounded-full bg-white hover:bg-gray-50 text-gray-600 border border-gray-300 shadow-sm z-10"
                    onClick={isRecording ? stopRecording : startRecording}
                    aria-label={
                      isRecording ? "Stop recording" : "Start recording"
                    }
                    disabled={isChatLoading}
                    title={
                      isRecording
                        ? "Stop voice recording"
                        : "Start voice recording"
                    }
                  >
                    {isRecording ? (
                      <svg
                        width="18"
                        height="18"
                        fill="currentColor"
                        stroke="currentColor"
                        strokeWidth="1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="animate-pulse text-red-500"
                      >
                        <line x1="1" y1="1" x2="23" y2="23" />
                        <path d="M9 9v3a3 3 0 0 0 6 0v-1" />
                        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                        <path d="M12 19v2" />
                      </svg>
                    ) : (
                      <svg
                        width="18"
                        height="18"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 19v2" />
                        <path d="M8 10v2a4 4 0 0 0 8 0v-2" />
                        <rect x="8" y="2" width="8" height="12" rx="4" />
                      </svg>
                    )}
                  </button>
                </div>
                <Button
                  onClick={handleChatSubmit}
                  disabled={!chatInput.trim() || isChatLoading}
                >
                  Send
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* Inventory Stage */}
        {stage === "inventory" && (
          <div className="space-y-6 animate-fade-in-up">
            <Button variant="outline" onClick={startOver} className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>

            <Card className="p-6 border-0 shadow-beauty">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Inventory Check
              </h2>
              <p className="text-muted-foreground mb-6">
                Check product availability by entering product name or SKU ID
              </p>

              {/* Search Input */}
              <div className="space-y-4 mb-6">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 relative">
                    <InputWithCamera
                      value={inventoryInput}
                      onInvInputChange={(
                        invInputStr: string,
                        existingProdSelection: boolean
                      ) => {
                        setInventoryInput(invInputStr);
                        setExistingProdSelected(existingProdSelection);
                      }}
                      placeholder="Enter product name or SKU ID... (you can also capture/upload an image)"
                      className="w-full pr-24"
                      existingProdSelected={existingProdSelected}
                    />
                    <button
                      type="button"
                      className="absolute right-14 top-2 p-2 rounded-full bg-white hover:bg-gray-50 text-gray-600 border border-gray-300 shadow-sm z-10"
                      onClick={
                        isInventoryRecording
                          ? stopInventoryRecording
                          : startInventoryRecording
                      }
                      aria-label={
                        isInventoryRecording
                          ? "Stop recording"
                          : "Start recording"
                      }
                      disabled={isInventoryLoading}
                      title={
                        isInventoryRecording
                          ? "Stop voice recording"
                          : "Start voice recording"
                      }
                    >
                      {isInventoryRecording ? (
                        <svg
                          width="18"
                          height="18"
                          fill="currentColor"
                          stroke="currentColor"
                          strokeWidth="1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="animate-pulse text-red-500"
                        >
                          <line x1="1" y1="1" x2="23" y2="23" />
                          <path d="M9 9v3a3 3 0 0 0 6 0v-1" />
                          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                          <path d="M12 19v2" />
                        </svg>
                      ) : (
                        <svg
                          width="18"
                          height="18"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 19v2" />
                          <path d="M8 10v2a4 4 0 0 0 8 0v-2" />
                          <rect x="8" y="2" width="8" height="12" rx="4" />
                        </svg>
                      )}
                    </button>
                  </div>
                  <Button
                    onClick={handleInventoryCheck}
                    disabled={!inventoryInput.trim() || isInventoryLoading}
                    className="px-8 py-2 min-w-[100px]"
                  >
                    {isInventoryLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Check"
                    )}
                  </Button>
                </div>
              </div>

              {/* Results */}
              {inventoryResults.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-foreground">
                    Results:
                  </h3>
                  {inventoryResults.map((result, index) => (
                    <Card key={index} className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium text-foreground">
                            {result.name}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            SKU: {result.sku}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Brand: {result.brand}
                          </p>
                          {result.mrp > 0 && (
                            <p className="text-sm text-foreground">
                              Price: ₹{result.mrp}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <div
                            className={`px-3 py-1 rounded-full text-sm font-medium ${
                              result.is_in_stock > 0
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {result.is_in_stock > 0
                              ? "In Stock"
                              : "Out of Stock"}
                          </div>
                          {result.is_in_stock > 0 && (
                            <p className="text-sm text-muted-foreground mt-1">
                              Qty: {result.quantity}
                            </p>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Product Comparer Stage */}
        {stage === "comparer" && (
          <div className="space-y-6 animate-fade-in-up">
            <Button variant="outline" onClick={startOver} className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>

            <Card className="p-6 border-0 shadow-beauty">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Product Comparison
              </h2>
              <p className="text-muted-foreground mb-6">
                Compare two products by entering their names or SKU IDs
              </p>

              {/* Input Fields */}
              <div className="space-y-4 mb-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label
                      htmlFor="product1"
                      className="text-sm font-medium text-gray-700"
                    >
                      Product 1
                    </Label>
                    <div className="relative">
                      <InputWithCamera
                        value={compareProduct1}
                        onInvInputChange={setCompareProduct1}
                        placeholder="Enter first product name/SKU or capture image..."
                        className="w-full pr-24"
                      />
                      <button
                        type="button"
                        className="absolute right-14 top-2 p-2 rounded-full bg-white hover:bg-gray-50 text-gray-600 border border-gray-300 shadow-sm z-10"
                        onClick={
                          isCompareRecording1
                            ? stopCompareRecording1
                            : startCompareRecording1
                        }
                        aria-label={
                          isCompareRecording1
                            ? "Stop recording"
                            : "Start recording"
                        }
                        disabled={isComparerLoading}
                        title={
                          isCompareRecording1
                            ? "Stop voice recording"
                            : "Start voice recording"
                        }
                      >
                        {isCompareRecording1 ? (
                          <svg
                            width="18"
                            height="18"
                            fill="currentColor"
                            stroke="currentColor"
                            strokeWidth="1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="animate-pulse text-red-500"
                          >
                            <line x1="1" y1="1" x2="23" y2="23" />
                            <path d="M9 9v3a3 3 0 0 0 6 0v-1" />
                            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                            <path d="M12 19v2" />
                          </svg>
                        ) : (
                          <svg
                            width="18"
                            height="18"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M12 19v2" />
                            <path d="M8 10v2a4 4 0 0 0 8 0v-2" />
                            <rect x="8" y="2" width="8" height="12" rx="4" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="product2"
                      className="text-sm font-medium text-gray-700"
                    >
                      Product 2
                    </Label>
                    <div className="relative">
                      <InputWithCamera
                        value={compareProduct2}
                        onInvInputChange={setCompareProduct2}
                        placeholder="Enter second product name/SKU or capture image..."
                        className="w-full pr-20"
                      />
                      <button
                        type="button"
                        className="absolute right-12 top-2 p-2 rounded-full bg-background hover:bg-muted text-muted-foreground border border-gray-200"
                        onClick={
                          isCompareRecording2
                            ? stopCompareRecording2
                            : startCompareRecording2
                        }
                        aria-label={
                          isCompareRecording2
                            ? "Stop recording"
                            : "Start recording"
                        }
                        disabled={isComparerLoading}
                        title={
                          isCompareRecording2
                            ? "Stop voice recording"
                            : "Start voice recording"
                        }
                      >
                        {isCompareRecording2 ? (
                          <svg
                            width="20"
                            height="20"
                            fill="currentColor"
                            stroke="currentColor"
                            strokeWidth="1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="animate-pulse text-red-500"
                          >
                            <line x1="1" y1="1" x2="23" y2="23" />
                            <path d="M9 9v3a3 3 0 0 0 6 0v-1" />
                            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                            <path d="M12 19v2" />
                          </svg>
                        ) : (
                          <svg
                            width="20"
                            height="20"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M12 19v2" />
                            <path d="M8 10v2a4 4 0 0 0 8 0v-2" />
                            <rect x="8" y="2" width="8" height="12" rx="4" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-center mb-6">
                <Button
                  onClick={handleComparer}
                  disabled={
                    isComparerLoading ||
                    !compareProduct1.trim() ||
                    !compareProduct2.trim()
                  }
                  className="px-8 py-2 min-w-[160px]"
                >
                  {isComparerLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : null}
                  Compare Products
                </Button>
              </div>

              {/* Comparison Results */}
              {comparisonResult && (
                <div className="space-y-8">
                  {/* Product Overview Cards */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Product 1 Card */}
                    <Card className="overflow-hidden border-2 hover:shadow-lg transition-shadow">
                      <div className="relative">
                        {comparisonResult.product1?.main_image && (
                          <div className="aspect-square w-full overflow-hidden bg-gradient-to-br from-pink-50 to-purple-50">
                            <img
                              src={comparisonResult.product1.main_image}
                              alt={comparisonResult.product1.name}
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                e.currentTarget.src =
                                  "https://via.placeholder.com/300x300?text=Product+1";
                              }}
                            />
                          </div>
                        )}
                        <div className="absolute top-3 left-3">
                          <span className="bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                            Product 1
                          </span>
                        </div>
                      </div>

                      <div className="p-6 space-y-4">
                        <div>
                          <h3 className="text-xl font-bold text-foreground line-clamp-2">
                            {comparisonResult.product1?.name}
                          </h3>
                          <p className="text-sm text-muted-foreground mt-1">
                            by{" "}
                            <span className="font-medium">
                              {comparisonResult.product1?.brand || "N/A"}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            {comparisonResult.product1?.price &&
                            comparisonResult.product1.price !== "N/A" ? (
                              <span className="text-2xl font-bold text-green-600">
                                ₹{comparisonResult.product1.price}
                              </span>
                            ) : (
                              <span className="text-sm text-muted-foreground">
                                Price not available
                              </span>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">SKU</p>
                            <p className="text-sm font-mono">
                              {comparisonResult.product1?.sku_id}
                            </p>
                          </div>
                        </div>

                        {comparisonResult.product1?.rating &&
                          comparisonResult.product1.rating !== "N/A" && (
                            <div className="flex items-center space-x-2">
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <span
                                    key={i}
                                    className={`text-sm ${
                                      i <
                                      Math.floor(
                                        comparisonResult.product1.rating
                                      )
                                        ? "text-yellow-400"
                                        : "text-gray-300"
                                    }`}
                                  >
                                    ★
                                  </span>
                                ))}
                              </div>
                              <span className="text-sm text-muted-foreground">
                                {comparisonResult.product1.rating} (
                                {comparisonResult.product1.rating_count || 0}{" "}
                                reviews)
                              </span>
                            </div>
                          )}
                      </div>
                    </Card>

                    {/* Product 2 Card */}
                    <Card className="overflow-hidden border-2 hover:shadow-lg transition-shadow">
                      <div className="relative">
                        {comparisonResult.product2?.main_image && (
                          <div className="aspect-square w-full overflow-hidden bg-gradient-to-br from-pink-50 to-purple-50">
                            <img
                              src={comparisonResult.product2.main_image}
                              alt={comparisonResult.product2.name}
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                e.currentTarget.src =
                                  "https://via.placeholder.com/300x300?text=Product+2";
                              }}
                            />
                          </div>
                        )}
                        <div className="absolute top-3 right-3">
                          <span className="bg-purple-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                            Product 2
                          </span>
                        </div>
                      </div>

                      <div className="p-6 space-y-4">
                        <div>
                          <h3 className="text-xl font-bold text-foreground line-clamp-2">
                            {comparisonResult.product2?.name}
                          </h3>
                          <p className="text-sm text-muted-foreground mt-1">
                            by{" "}
                            <span className="font-medium">
                              {comparisonResult.product2?.brand || "N/A"}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            {comparisonResult.product2?.price &&
                            comparisonResult.product2.price !== "N/A" ? (
                              <span className="text-2xl font-bold text-green-600">
                                ₹{comparisonResult.product2.price}
                              </span>
                            ) : (
                              <span className="text-sm text-muted-foreground">
                                Price not available
                              </span>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">SKU</p>
                            <p className="text-sm font-mono">
                              {comparisonResult.product2?.sku_id}
                            </p>
                          </div>
                        </div>

                        {comparisonResult.product2?.rating &&
                          comparisonResult.product2.rating !== "N/A" && (
                            <div className="flex items-center space-x-2">
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <span
                                    key={i}
                                    className={`text-sm ${
                                      i <
                                      Math.floor(
                                        comparisonResult.product2.rating
                                      )
                                        ? "text-yellow-400"
                                        : "text-gray-300"
                                    }`}
                                  >
                                    ★
                                  </span>
                                ))}
                              </div>
                              <span className="text-sm text-muted-foreground">
                                {comparisonResult.product2.rating} (
                                {comparisonResult.product2.rating_count || 0}{" "}
                                reviews)
                              </span>
                            </div>
                          )}
                      </div>
                    </Card>
                  </div>

                  {/* Detailed Comparison Table */}
                  {comparisonResult.comparison_table &&
                    comparisonResult.comparison_table.length > 0 && (
                      <Card className="p-6 border-0 shadow-lg">
                        <h4 className="text-lg font-semibold text-foreground mb-4 flex items-center">
                          <span className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-3">
                            <span className="text-white text-sm">📊</span>
                          </span>
                          Detailed Comparison
                        </h4>

                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse">
                            <thead>
                              <tr className="border-b border-gray-200">
                                <th className="text-left py-3 px-4 font-semibold text-muted-foreground">
                                  Feature
                                </th>
                                <th className="text-center py-3 px-4 font-semibold text-blue-600">
                                  {comparisonResult.product1?.name?.substring(
                                    0,
                                    30
                                  )}
                                  ...
                                </th>
                                <th className="text-center py-3 px-4 font-semibold text-purple-600">
                                  {comparisonResult.product2?.name?.substring(
                                    0,
                                    30
                                  )}
                                  ...
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {comparisonResult.comparison_table.map(
                                (row, index) => (
                                  <tr
                                    key={index}
                                    className={`${
                                      index % 2 === 0
                                        ? "bg-gray-50"
                                        : "bg-white"
                                    } hover:bg-gray-100 transition-colors`}
                                  >
                                    <td className="py-3 px-4 font-medium text-gray-900">
                                      {row.attribute}
                                    </td>
                                    <td className="py-3 px-4 text-center text-gray-700">
                                      {row.product1}
                                    </td>
                                    <td className="py-3 px-4 text-center text-gray-700">
                                      {row.product2}
                                    </td>
                                  </tr>
                                )
                              )}
                            </tbody>
                          </table>
                        </div>
                      </Card>
                    )}

                  {/* Analysis Section */}
                  {(comparisonResult.ai_analysis ||
                    comparisonResult.analysis) && (
                    <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 border-0 shadow-lg">
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                            <span className="text-white text-lg">🤖</span>
                          </div>
                        </div>
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-foreground mb-3">
                            AI Assistant Analysis
                          </h4>
                          <div className="text-muted-foreground leading-relaxed whitespace-pre-line">
                            {comparisonResult.ai_analysis ||
                              comparisonResult.analysis}
                          </div>
                        </div>
                      </div>
                    </Card>
                  )}
                </div>
              )}
            </Card>
          </div>
        )}
      </div>

      {/* Product Details Modal */}
      <ProductDetails
        isOpen={isProductDetailsOpen}
        onClose={() => setIsProductDetailsOpen(false)}
        skuId={selectedProductSku}
        storeId={storeId}
      />
    </div>
  );
};

export default BeautyAssistant;
