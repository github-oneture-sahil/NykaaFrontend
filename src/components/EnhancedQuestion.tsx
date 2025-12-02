import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface EnhancedQuestionProps {
  facet: string;
  prompt: string;
  options: string[];
  has_custom_facet?: boolean; // Add this field
  selectedAnswers: Record<string, any>;
  onAnswerChange: (facet: string, value: any) => void;
}

export const EnhancedQuestion: React.FC<EnhancedQuestionProps> = ({
  facet,
  prompt,
  options,
  has_custom_facet = false, // Add this prop with default
  selectedAnswers,
  onAnswerChange,
}) => {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customValue, setCustomValue] = useState("");

  const handleCustomInputSubmit = () => {
    if (customValue.trim()) {
      const currentSelected = selectedAnswers[facet] || [];
      onAnswerChange(facet, [...currentSelected, customValue.trim()]);
      setCustomValue("");
      setShowCustomInput(false);
    }
  };

  const handleMultiSelect = (value: string) => {
    const currentSelected = selectedAnswers[facet] || [];
    let newSelected;

    if (value === "No Preference") {
      // If "No Preference" is selected, clear all other selections
      newSelected = currentSelected.includes("No Preference")
        ? []
        : ["No Preference"];
    } else {
      // Remove "No Preference" if other options are selected
      const filteredSelected = currentSelected.filter(
        (item: string) => item !== "No Preference"
      );

      if (filteredSelected.includes(value)) {
        // Remove if already selected
        newSelected = filteredSelected.filter((item: string) => item !== value);
      } else {
        // Add to selection
        newSelected = [...filteredSelected, value];
      }
    }

    onAnswerChange(facet, newSelected);
  };

  // Single Selection with Buttons (default)
  return (
    <Card className="p-6 border-0 shadow-beauty">
      <h3 className="text-xl font-semibold text-foreground mb-4">{prompt}</h3>

      {/* Multi-select or Single-select based on allow_multiple */}

      <div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {options.map((option, index) => {
            const currentSelected = selectedAnswers[facet] || [];
            const isSelected = currentSelected.includes(option);

            return (
              <Button
                key={index}
                variant={isSelected ? "default" : "outline"}
                onClick={() => handleMultiSelect(option)}
                className="h-auto py-3 px-4 text-left justify-center capitalize transition-all duration-200"
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`w-4 h-4 border-2 rounded flex items-center justify-center ${
                      isSelected
                        ? "bg-primary border-primary"
                        : "border-gray-300"
                    }`}
                  >
                    {isSelected && (
                      <svg
                        className="w-3 h-3 text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </div>
                  {option}
                </div>
              </Button>
            );
          })}

          {/* Custom Input Button */}
          {has_custom_facet && (
            <Button
              variant="outline"
              onClick={() => setShowCustomInput(!showCustomInput)}
              className="h-auto py-3 px-4 text-left justify-center transition-all duration-200 border-dashed"
            >
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-gray-300 rounded flex items-center justify-center">
                  <span className="text-xs">+</span>
                </div>
                Custom Option
              </div>
            </Button>
          )}
        </div>

        {/* Custom Input Field */}
        {showCustomInput && has_custom_facet && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <Label
              htmlFor={`${facet}-custom`}
              className="text-sm font-medium mb-2 block"
            >
              Enter your custom {facet.toLowerCase()}:
            </Label>
            <div className="flex gap-2">
              <Input
                id={`${facet}-custom`}
                value={customValue}
                onChange={(e) => setCustomValue(e.target.value)}
                placeholder={`Enter custom ${facet.toLowerCase()}...`}
                onKeyPress={(e) =>
                  e.key === "Enter" && handleCustomInputSubmit()
                }
              />
              <Button
                onClick={handleCustomInputSubmit}
                disabled={!customValue.trim()}
              >
                Add
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowCustomInput(false);
                  setCustomValue("");
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {selectedAnswers[facet] && selectedAnswers[facet].length > 0 && (
          <div className="mt-4 p-3 bg-primary/10 rounded-lg">
            <p className="text-sm text-muted-foreground">
              Selected:{" "}
              <span className="font-medium capitalize">
                {selectedAnswers[facet].join(", ")}
              </span>
            </p>
          </div>
        )}
      </div>
    </Card>
  );
};
