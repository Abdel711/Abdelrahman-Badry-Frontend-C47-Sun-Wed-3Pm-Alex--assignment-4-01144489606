import { useState, useContext } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../../context/AuthContext";

import {
  Form,
  Card,
  CardHeader,
  CardBody,
  Input,
  Button,
} from "@heroui/react";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, { message: "Email is required" })
    .email({ message: "Invalid email format" }),
  password: z
    .string()
    .min(1, { message: "Password is required" }),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function Login() {
  const navigate = useNavigate();
  const auth = useContext(AuthContext);

  const [apiError, setApiError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onSubmit",
    defaultValues: {
      email: "",
      password: "",
    },
  });

function handleLogin(data: LoginFormData) {
  setApiError(null);
  setSuccessMessage(null);
  setIsLoading(true);

  const payload = {
    email: data.email.trim(),
    password: data.password,
  };

  axios
    .post("https://route-posts.routemisr.com/users/signin", payload)
    .then((response) => {
      // 1. Log response to inspect exact structure in Console (F12)
      console.log("Full Login Response:", response);
      console.log("Response Data:", response.data);

      const resData = response.data;

      // 2. Extract token from all possible locations
      const token =
        resData?.token ||
        resData?.userToken ||
        resData?.data?.token ||
        resData?.user?.token ||
        response.headers["token"] ||
        response.headers["authorization"];

      if (token) {
        // Save token in context and localStorage
        if (auth?.setUserToken) {
          auth.setUserToken(token);
        } else {
          localStorage.setItem("token", token);
          localStorage.setItem("userToken", token);
        }

        setSuccessMessage("Signed in successfully!");

        // Redirect immediately to Home
        navigate("/", { replace: true });
      } else {
        setApiError("Authentication failed: Token missing in response.");
      }
    })
    .catch((error) => {
      console.error("Login Error:", error);

      if (axios.isAxiosError(error) && error.response) {
        const resData = error.response.data;
        const rawMsg =
          typeof resData?.message === "string"
            ? resData.message
            : typeof resData?.error === "string"
            ? resData.error
            : "Invalid email or password";

        setApiError(rawMsg);
      } else {
        setApiError("An unexpected network error occurred. Please try again.");
      }
    })
    .finally(() => {
      setIsLoading(false);
    });
}

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-2">
        <CardHeader className="flex flex-col gap-1 items-center justify-center pb-2">
          <h1 className="text-2xl font-bold text-primary">Welcome Back</h1>
          <p className="text-xs text-default-500">Log in to access your account</p>
        </CardHeader>

        <CardBody className="gap-3">
          {/* Green Success Banner */}
          {successMessage && (
            <div className="p-3 rounded-lg bg-success-50 border border-success-200 text-success text-xs font-medium text-center">
              {successMessage}
            </div>
          )}

          {/* Red Error Banner */}
          {apiError && !successMessage && (
            <div className="p-3 rounded-lg bg-danger-50 border border-danger-200 text-danger text-xs font-medium text-center">
              {apiError}
            </div>
          )}

          {/* HeroUI Form Wrapper */}
          <Form onSubmit={handleSubmit(handleLogin)} className="flex flex-col gap-3 w-full">
            <Input
              isRequired
              size="sm"
              type="email"
              label="User Email"
              variant="bordered"
              placeholder="name@example.com"
              isInvalid={!!errors.email}
              errorMessage={errors.email?.message}
              {...register("email")}
            />

            <Input
              isRequired
              size="sm"
              type="password"
              label="Password"
              variant="bordered"
              placeholder="••••••••"
              isInvalid={!!errors.password}
              errorMessage={errors.password?.message}
              {...register("password")}
            />

            <Button
              color="primary"
              type="submit"
              isLoading={isLoading}
              isDisabled={!!successMessage}
              className="w-full mt-2 font-semibold"
            >
              {isLoading ? "Logging In..." : "Log In"}
            </Button>
          </Form>

          <p className="text-center text-xs text-default-500 mt-2">
            Don't have an account?{" "}
            <Link to="/register" className="text-primary font-semibold hover:underline">
              Register
            </Link>
          </p>
        </CardBody>
      </Card>
    </div>
  );
}