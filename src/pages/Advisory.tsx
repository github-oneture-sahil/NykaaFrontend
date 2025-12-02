import { Card } from "@/components/ui/card";
import { advisory } from "@/services/services";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Header } from "@/components/Header";
import defaultUser from "../assets/DefaultUser.png";

const Advisory = () => {
  const [advisors, setAdvisors] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedStore, setSelectedStore] = useState("");
  const { toast } = useToast();
  const auth = JSON.parse(localStorage.getItem("auth"));

  const showAdvisors = async () => {
    try {
      const result = await advisory(auth.access_token);
      setAdvisors(result.beauty_advisors);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load advisors",
        variant: "destructive",
      });
    }
  };

  const filteredStores = search.length >= 2 ? advisors.filter((s) => s.full_name.toLowerCase().includes(search.toLowerCase())): [];

  const handleSelect = (advisorName) => {
    setSelectedStore(advisorName);
    setSearch(advisorName);
    // setAdvisors(filteredStores);
  };

  // const showAdvisors = async () => {
  //   try {
  //     const result = {
  //       success: true,
  //       beauty_advisors: [
  //         {
  //           ba_id: 1,
  //           store_id: "L32",
  //           full_name: "Priya Sharma",
  //           gender: "Female",
  //           phone: null,
  //           joined_date: null,
  //           status: "ACTIVE",
  //           created_by: null,
  //           created_at: "2025-11-21T16:22:01",
  //         },
  //         {
  //           ba_id: 2,
  //           store_id: "L32",
  //           full_name: "Neha Verma",
  //           gender: "Female",
  //           phone: null,
  //           joined_date: null,
  //           status: "ACTIVE",
  //           created_by: null,
  //           created_at: "2025-11-21T16:22:01",
  //         },
  //         {
  //           ba_id: 4,
  //           store_id: "L32",
  //           full_name: "Asha Gupta",
  //           gender: "Female",
  //           phone: null,
  //           joined_date: null,
  //           status: "INACTIVE",
  //           created_by: null,
  //           created_at: "2025-11-21T16:23:34",
  //         },
  //       ],
  //     };
  //     setAdvisors(result.beauty_advisors);
  //   } catch (error) {
  //     toast({
  //       title: "Error",
  //       description: "Failed to load advisors",
  //       variant: "destructive",
  //     });
  //   }
  // };

  useEffect(() => {
    showAdvisors();
    // if(search.len)
  }, []);

  return (
    <div className="min-h-screen bg-background p-6">
      <Header />
      <div className="w-full max-w-md mx-auto mt-6">
        <input
          type="text"
          value={search}
          placeholder="Search advisor"
          className="border w-full p-2 rounded-md focus:outline-none"
          onChange={(e) => setSearch(e.target.value)}
        />

        {search.length > 0 && search.length < 2 && (
          <p className="text-gray-500 text-sm mt-2">
            Type at least <strong>2 characters</strong> to search...
          </p>
        )}

        <ul className="mt-2 border rounded-md bg-white max-h-40 overflow-y-auto">
          {filteredStores.map((advisor) => (
            <li
              key={advisor.ba_id}
              onClick={() => handleSelect(advisor.full_name)}
              className="p-2 cursor-pointer hover:bg-gray-100"
            >
              {advisor.full_name}
            </li>
          ))}
        </ul>

        {search.length >= 2 && filteredStores.length === 0 && (
          <p className="text-red-500 text-sm mt-2">No advisors found.</p>
        )}
      </div>
      <div className="max-w-6xl mx-auto p-6">
  {selectedStore
    ? (
      // Show only selected advisor
      advisors
        .filter((a) => a.full_name === selectedStore)
        .map((advisor) => (
          <Card
            key={advisor.ba_id}
            className="group cursor-pointer border-0 bg-card shadow-md hover:scale-105 transition-all"
          >
            <div className="p-6 text-center">
              <img src={advisor.img || defaultUser} className="w-full h-64 object-cover rounded" />
              <h3 className="text-xl font-semibold mt-3">{advisor.full_name}</h3>
              <p className="text-muted-foreground">Store: {advisor.store_id}</p>
            </div>
          </Card>
        ))
    )
    : (
      // Show all advisors
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {advisors.map((advisor) => (
          <Card
            key={advisor.ba_id}
            className="group cursor-pointer border-0 bg-card shadow-md hover:scale-105 transition-all"
          >
            <div className="p-6 text-center">
              <img
                src={advisor.img || defaultUser}
                alt={advisor.full_name}
                className="w-full h-64 object-cover rounded"
              />
              <h3 className="text-xl font-semibold mt-3">{advisor.full_name}</h3>
              <p className="text-muted-foreground">Store: {advisor.store_id}</p>
            </div>
          </Card>
        ))}
      </div>
    )}
</div>
    </div>
  );
};

export default Advisory;
