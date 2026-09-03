import { useContext } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastProvider } from "@heroui/react";
import Layout from "./components/layout/Layout";
import Home from "./components/home/Home";
import Login from "./components/login/Login";
import Register from "./components/register/Register";
import Profile from "./components/profile/Profile";
import PostDetails from "./components/postDetails/PostDetails";
import { AuthContext } from "./context/AuthContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // Keep cached data fresh for 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  const auth = useContext(AuthContext);

  const token =
    auth?.userToken ||
    localStorage.getItem("token") ||
    localStorage.getItem("userToken");

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider placement="bottom-right" />
      <BrowserRouter>
        <Routes>
          {/* Public Auth routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Main App routes */}
          <Route element={token ? <Layout /> : <Navigate to="/login" replace />}>
            <Route path="/" element={<Home />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/post/:id" element={<PostDetails />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}