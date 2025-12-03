import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { Check, ChevronsUpDown } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { login, StoreList } from "@/services/services";
import { useNavigate } from "react-router-dom";
import { add } from "date-fns";

const Login = () => {
  const [mode, setMode] = useState("login");
  const [storeId, setStoreId] = useState("");
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [userType, setUserType] = useState("");
  const [search, setSearch] = useState("");
  const [nearbyStore, setNearByStore] = useState("");
  const [selectedStore, setSelectedStore] = useState("");
  const [selectedNearbyStore, setSelectedNearbyStores] = useState([]);
  const [loading, setLoading] = useState(false);
  // const [storeList, setStoreList] = useState([]);
  const { toast } = useToast();
  const navigate = useNavigate();

  const storeList = ["Phoniex Marketcity", "R city", "Odien"];

  const filteredStores =
    search.length >= 2
      ? storeList.filter((s) => s.toLowerCase().includes(search.toLowerCase()))
      : [];

  const filteredNearbyStores =
    nearbyStore.length >= 2
      ? storeList.filter((s) =>
          s.toLowerCase().includes(nearbyStore.toLowerCase())
        )
      : [];

  const handleSelect = (store) => {
    setSelectedStore(store);
    setSearch(store);
  };

  const addNearByStore = (store) => {
    setNearByStore('');
    if (selectedNearbyStore.length < 3) {
      setSelectedNearbyStores((prev) => [...prev, store]);
      console.log("Updated Stores:", selectedNearbyStore);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeId.trim() || !password.trim()) {
      toast({
        title: "Missing Fields",
        description: "Please enter both Store ID and Password.",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);
    try {
      const userLoginData = await login(storeId, password);
      console.log(userLoginData);
      localStorage.setItem("auth", JSON.stringify(userLoginData));
      navigate("/advisors");
      // navigate("/advisors", {
      //   state: { userData :userLoginData },
      // });
    } catch (error) {
      toast({
        title: "Error",
        description: "Please enter both Store ID and Password.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // const getStoreList = async() =>{
  //   try{
  //     const storeListData = await StoreList();
  //     if(storeListData.status==200){
  //       setStoreList(storeListData);
  //     }
  //   }
  //   catch(error){
  //     toast({
  //       title: "Error",
  //       description: "Failed to load store list.",
  //       variant: "destructive",
  //     });
  //   }
  // }

  const handleManagerLogin = () => {
    // TODO: Implement manager login logic or redirect
    toast({
      title: "Manager Login",
      description: "Manager login CTA clicked.",
    });
  };

  const resetForm = () => {
    setUserName("");
    setStoreId("");
    setPassword("");
    setSearch("");
    setUserType("");
  };

  useEffect(() => {
    //getStoreList();
    console.log("Updated Stores:", selectedNearbyStore);
  }, [selectedNearbyStore]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 shadow-lg">
        <div className="flex justify-center gap-4 mb-4">
          <Button
            variant={mode === "login" ? "default" : "outline"}
            onClick={() => {
              setMode("login");
              resetForm();
            }}
          >
            Login
          </Button>
          <Button
            variant={mode === "signup" ? "default" : "outline"}
            onClick={() => {
              setMode("signup");
              resetForm();
            }}
          >
            Sign Up
          </Button>
        </div>
        {/* <h2 className="text-2xl font-bold mb-6 text-center">Store Login</h2> */}
        {mode == "login" && (
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              placeholder="Email"
              value={storeId}
              onChange={(e) => setStoreId(e.target.value)}
              disabled={loading}
              className="bg-white"
              autoFocus
            />
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              className="bg-white"
            />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </Button>
          </form>
        )}
        {mode == "signup" && (
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              placeholder="Username"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              disabled={loading}
              className="bg-white"
            />
            <Input
              placeholder="Email"
              value={storeId}
              onChange={(e) => setStoreId(e.target.value)}
              disabled={loading}
              className="bg-white"
            />
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              className="bg-white"
            />
            <div className="w-full max-w-md mx-auto mt-6">
              <input
                type="text"
                value={search}
                placeholder="Search a store"
                className="border w-full p-2 rounded-md focus:outline-none"
                onChange={(e) => setSearch(e.target.value)}
              />

              {search.length>0 && search.length < 2 && (
                <p className="text-gray-500 text-sm mt-2">
                  Type at least <strong>2 characters</strong> to search...
                </p>
              )}

              {selectedStore.length<=0 && filteredStores.length > 0 && (
                <ul className="mt-2 border rounded-md bg-white max-h-40 overflow-y-auto">
                  {filteredStores.map((store, index) => (
                    <li
                      key={index}
                      onClick={() => handleSelect(store)}
                      className="p-2 cursor-pointer hover:bg-gray-100"
                    >
                      {store}
                    </li>
                  ))}
                </ul>
              )}

              {search.length >= 2 && filteredStores.length === 0 && (
                <p className="text-red-500 text-sm mt-2">No stores found.</p>
              )}
            </div>
            <div className="w-full max-w-md mx-auto mt-6">
              <input
                type="text"
                value={nearbyStore}
                placeholder="Search nearby stores"
                className="border w-full p-2 rounded-md focus:outline-none"
                onChange={(e) => setNearByStore(e.target.value)}
              />

              {nearbyStore.length > 0 && nearbyStore.length < 2 && (
                <p className="text-gray-500 text-sm mt-2">
                  Type at least <strong>2 characters</strong> to search...
                </p>
              )}

              {filteredNearbyStores.length > 0 && (
                <ul className="mt-2 border rounded-md bg-white max-h-40 overflow-y-auto">
                  {filteredNearbyStores.map((store, index) => (
                    <li
                      key={index}
                      onClick={() => addNearByStore(store)}
                      className="p-2 cursor-pointer hover:bg-gray-100"
                    >
                      {store}
                    </li>
                  ))}
                </ul>
              )}

              {nearbyStore.length >= 2 && filteredNearbyStores.length === 0 && (
                <p className="text-red-500 text-sm mt-2">No stores found.</p>
              )}
            </div>

            {selectedNearbyStore.length>0 && (<div className="flex flex-wrap gap-2 p-2">
              {selectedNearbyStore.map((store, i) => (
                <Button
                  key={i}
                  variant="secondary"
                  className="rounded-full px-4 py-2 flex items-center gap-2"
                  onClick={() =>
                    setSelectedNearbyStores((prev) =>
                      prev.filter((s) => s !== store)
                    )
                  }
                >
                  {store} ✖
                </Button>
              ))}
            </div>
          )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Logging in..." : "Sign Up"}
            </Button>
          </form>
        )}
        {/* <div className="mt-6 text-center">
          <Button
            variant="outline"
            className="w-full"
            onClick={handleManagerLogin}
            disabled={loading}
          >
            Manager Login
          </Button>
        </div> */}
      </Card>
    </div>
  );
};

export default Login;
