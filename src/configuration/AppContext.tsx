import React, { createContext, useContext, useState } from "react";

interface AppContextType {
  storeId: string;
  setStoreId: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [storeId, setStoreId] = useState<string>("");

  return (
    <AppContext.Provider value={{ storeId, setStoreId }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
};
