import { Menu } from "lucide-react";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { useAppContext } from "@/configuration/AppContext";

export const Header = () => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { storeId } = useAppContext();

  return (
    <div className="flex items-center justify-between mb-8 pt-8">
      <Sheet open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon">
            <Menu className="h-4 w-4" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle>Settings</SheetTitle>
          </SheetHeader>
          <div className="space-y-4 mt-6">
            <div>
              <Label>Store ID</Label>
              <p>{storeId}</p>
            </div>
          </div>
        </SheetContent>
      </Sheet>
      <div className="text-center flex-1">
        <h1 className="text-4xl font-bold text-foreground mb-2">Beauty GPT</h1>
        <p className="text-lg text-muted-foreground">
          Discover your perfect makeup match
        </p>
      </div>
      <div className="w-10" /> {/* Spacer for balance */}
    </div>
  );
};
