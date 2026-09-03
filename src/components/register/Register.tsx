import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import {
  Form,
  Card,
  CardHeader,
  CardBody,
  Input,
  Select,
  SelectItem,
  Button,
} from "@heroui/react";

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const registerSchema = z
  .object({
    name: z
      .string()
      .min(1, { message: "Full Name is Required" })
      .min(3, { message: "At least 3 characters" })
      .max(50, { message: "Maximum 50 characters" }),
    username: z
      .string()
      .min(1, { message: "Username is Required" })
      .min(3, { message: "At least 3 characters" })
      .max(30, { message: "Maximum 30 characters" }),
    email: z
      .string()
      .min(1, { message: "User email is required" })
      .email({ message: "Invalid email format" }),
    password: z
      .string()
      .min(1, { message: "User password is required" })
      .min(8, { message: "Weak password" })
      .regex(passwordRegex, { message: "Password must include uppercase, lowercase, number, and special char" }),
    rePassword: z
      .string()
      .min(1, { message: "Password confirmation is required" })
      .min(8, { message: "Password must be at least 8 characters" }),
    dateOfBirth: z
      .string()
      .min(1, { message: "Date of birth is required" })
      .refine(
        (dateString) => {
          if (!dateString) return false;
          const [year, month, day] = dateString.split("-").map(Number);
          const birthDate = new Date(year, month - 1, day);
          const today = new Date();
          
          let age = today.getFullYear() - birthDate.getFullYear();
          const monthDiff = today.getMonth() - birthDate.getMonth();

          if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
          }
          return age >= 18;
        },
        { message: "You must be at least 18 years old" }
      ),
    gender: z.string().min(1, { message: "Gender is required" }),
  })
  .refine((data) => data.password === data.rePassword, {
    message: "Passwords do not match",
    path: ["rePassword"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function Register() {
  const navigate = useNavigate();
  const [apiError, setApiError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const {
    handleSubmit,
    register,
    control,
    setError,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: "onBlur",
    defaultValues: {
      name: "",
      username: "",
      email: "",
      dateOfBirth: "",
      gender: "",
      password: "",
      rePassword: "",
    },
  });

  function handleRegister(data: RegisterFormData) {
    setApiError(null);
    setSuccessMessage(null);
    setIsLoading(true);

    axios
      .post("https://route-posts.routemisr.com/users/signup", data)
      .then((response) => {
        if (response.status === 201 || response.data?.message === "success") {
          setSuccessMessage("Registration complete!");

          setTimeout(() => {
            navigate("/login");
          }, 1000);
        }
      })
      .catch((error) => {
        if (axios.isAxiosError(error) && error.response) {
          const resData = error.response.data;
          const rawMsg =
            typeof resData?.message === "string"
              ? resData.message
              : typeof resData?.error === "string"
              ? resData.error
              : JSON.stringify(resData?.message || resData?.error || "");

          const errorMsg = rawMsg.toLowerCase();

          if (errorMsg.includes("email")) {
            setError("email", { type: "server", message: "Email is already registered" });
          } else if (errorMsg.includes("username")) {
            setError("username", { type: "server", message: "Username is already taken" });
          } else {
            setApiError(rawMsg || "Registration failed. Please try again.");
          }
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
          <h1 className="text-2xl font-bold text-primary">Register Now</h1>
          <p className="text-xs text-default-500">Create your account to get started</p>
        </CardHeader>

        <CardBody className="gap-3">
          {/* Success Alert Banner */}
          {successMessage && (
            <div className="p-3 rounded-lg bg-success-50 border border-success-200 text-success text-xs font-medium text-center">
              {successMessage}
            </div>
          )}

          {/* Error Alert Banner */}
          {apiError && (
            <div className="p-3 rounded-lg bg-danger-50 border border-danger-200 text-danger text-xs font-medium text-center">
              {apiError}
            </div>
          )}

          {/* HeroUI Form Component */}
          <Form onSubmit={handleSubmit(handleRegister)} className="flex flex-col gap-3 w-full">
            <Input
              isRequired
              size="sm"
              label="Full Name"
              variant="bordered"
              placeholder="John Doe"
              isInvalid={!!errors.name}
              errorMessage={errors.name?.message}
              {...register("name")}
            />

            <Input
              isRequired
              size="sm"
              label="User Name"
              variant="bordered"
              placeholder="johndoe"
              isInvalid={!!errors.username}
              errorMessage={errors.username?.message}
              {...register("username")}
            />

            <Input
              isRequired
              size="sm"
              type="email"
              label="User Email"
              variant="bordered"
              placeholder="john@example.com"
              isInvalid={!!errors.email}
              errorMessage={errors.email?.message}
              {...register("email")}
            />

            <Input
              isRequired
              size="sm"
              type="password"
              label="User Password"
              variant="bordered"
              placeholder="••••••••"
              isInvalid={!!errors.password}
              errorMessage={errors.password?.message}
              {...register("password")}
            />

            <Input
              isRequired
              size="sm"
              type="password"
              label="Confirm Password"
              variant="bordered"
              placeholder="••••••••"
              isInvalid={!!errors.rePassword}
              errorMessage={errors.rePassword?.message}
              {...register("rePassword")}
            />

            <Input
              isRequired
              size="sm"
              type="date"
              label="Date of Birth"
              variant="bordered"
              isInvalid={!!errors.dateOfBirth}
              errorMessage={errors.dateOfBirth?.message}
              {...register("dateOfBirth")}
            />

            <Controller
              name="gender"
              control={control}
              render={({ field }) => (
                <Select
                  isRequired
                  size="sm"
                  label="Gender"
                  placeholder="Select gender"
                  variant="bordered"
                  selectedKeys={field.value ? [field.value] : []}
                  onSelectionChange={(keys) => {
                    const selected = Array.from(keys)[0] as string;
                    field.onChange(selected || "");
                  }}
                  onClose={() => field.onBlur()}
                  isInvalid={!!errors.gender}
                  errorMessage={errors.gender?.message}
                >
                  <SelectItem key="male">Male</SelectItem>
                  <SelectItem key="female">Female</SelectItem>
                </Select>
              )}
            />

            <Button
              color="primary"
              type="submit"
              isLoading={isLoading}
              isDisabled={!!successMessage}
              className="w-full mt-2 font-semibold"
            >
              {isLoading ? "Creating Account..." : "Create Account"}
            </Button>
          </Form>

          <p className="text-center text-xs text-default-500 mt-2">
            Already have an account?{" "}
            <Link to="/login" className="text-primary font-semibold hover:underline">
              Log in
            </Link>
          </p>
        </CardBody>
      </Card>
    </div>
  );
}