import { Routes, Route } from "react-router-dom";
import NotFound from "@/pages/NotFound";
import Login from "@/pages/Login";
import Categories from "@/pages/Categories";
import { Questions } from "@/pages/Questions";
import Advisory from "@/pages/Advisory";

export const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Login />} />
    <Route path="/login" element={<Login />} />
    <Route path="/advisors" element={<Advisory/>} />
    <Route path="/categories" element={<Categories />} />
    <Route path="/questions" element={<Questions />} />
    {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
    <Route path="*" element={<NotFound />} />
  </Routes>
);
