
"use client";

import { useState, type FormEvent, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User,
  ArrowRight,
} from "lucide-react";

type Form = {
  name: string;
  email: string;
  phone: string;
  password: string;
};

type RegisterApiResponse = {
  success?: boolean;
  message?: string;
};

export default function Register() {
  const router = useRouter();

  const [form, setForm] = useState<Form>({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.password
    ) {
      alert("Please fill all fields");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(form.email.trim())) {
      alert("Please enter a valid email");
      return;
    }

    const phoneRegex = /^[6-9]\d{9}$/;

    if (!phoneRegex.test(form.phone.trim())) {
      alert("Please enter a valid 10-digit Indian phone number");
      return;
    }

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

    if (!passwordRegex.test(form.password)) {
      alert(
        "Password must contain uppercase, lowercase, number, special character and be at least 8 characters."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: `+91${form.phone.trim()}`,
          password: form.password,
        }),
      });

      const data: RegisterApiResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      alert("Registration successful! Please login.");
      router.push("/login");
    } catch (error: unknown) {
      console.error("Error during registration:", error);

      alert(
        error instanceof Error
          ? error.message
          : "An error occurred during registration. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement>,
    field: keyof Form
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: e.target.value,
    }));
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#120805]">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/register-bg.jpg')",
        }}
      />

      <div className="absolute inset-0 bg-black/40" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-6 py-10">
        <div className="grid w-full max-w-6xl overflow-hidden rounded-[30px] border border-[#704326] bg-[#1c0d08] shadow-2xl lg:grid-cols-2">
          {/* LEFT SIDE */}
          <div
            className="relative hidden min-h-[650px] overflow-hidden bg-cover bg-center lg:block"
            style={{
              backgroundImage: "url('/register-bg.jpg')",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="absolute inset-0 bg-black/30" />

            <div className="relative z-10 flex h-full flex-col justify-end p-12">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#e08a35]">
                Brew & White
              </p>

              <h1 className="mt-4 font-[family-name:var(--font-playfair)] text-6xl font-bold leading-none text-[#f5e1ca]">
                Begin Your
                <br />
                Coffee
                <br />
                Journey
              </h1>

              <p className="mt-5 max-w-md text-lg leading-7 text-[#ead6c2]">
                Create your account and discover coffee,
                desserts and flavors made for every moment.
              </p>
            </div>
          </div>

          {/* RIGHT REGISTER */}
          <div className="flex min-h-[650px] items-center justify-center bg-[#21120c] px-7 py-12 sm:px-12">
            <div className="w-full max-w-md">
              {/* Logo */}
              <Image
                src="/logo.jpg"
                alt="Brew & White"
                width={160}
                height={64}
                priority
                className="mx-auto mb-6 h-16 w-auto rounded-xl object-contain"
              />

              {/* Heading */}
              <div className="mb-8 text-center">
                <h2 className="font-[family-name:var(--font-playfair)] text-4xl font-bold text-[#f5e1ca]">
                  Create Account
                </h2>

                <p className="mt-3 text-[#bda493]">
                  Join us and start your coffee journey
                </p>
              </div>

              <form onSubmit={handleRegister} className="space-y-5">
                {/* Name */}
                <div>
                  <label
                    htmlFor="register-name"
                    className="mb-2 block text-sm font-medium text-[#f1dfcd]"
                  >
                    Full Name
                  </label>

                  <div className="flex items-center rounded-xl border border-[#684631] bg-[#2a1811] px-4 focus-within:border-[#c06b1b]">
                    <User
                      size={19}
                      className="mr-3 text-[#c06b1b]"
                    />

                    <input
                      id="register-name"
                      type="text"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={(e) => handleInputChange(e, "name")}
                      disabled={loading}
                      required
                      className="w-full bg-transparent py-4 text-[#f5e1ca] outline-none placeholder:text-[#927769]"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="register-email"
                    className="mb-2 block text-sm font-medium text-[#f1dfcd]"
                  >
                    Email
                  </label>

                  <div className="flex items-center rounded-xl border border-[#684631] bg-[#2a1811] px-4 focus-within:border-[#c06b1b]">
                    <Mail
                      size={19}
                      className="mr-3 text-[#c06b1b]"
                    />

                    <input
                      id="register-email"
                      type="email"
                      autoComplete="email"
                      placeholder="Enter your email"
                      value={form.email}
                      onChange={(e) => handleInputChange(e, "email")}
                      disabled={loading}
                      required
                      className="w-full bg-transparent py-4 text-[#f5e1ca] outline-none placeholder:text-[#927769]"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="register-phone"
                    className="mb-2 block text-sm font-medium text-[#f1dfcd]"
                  >
                    Phone
                  </label>

                  <div className="flex items-center rounded-xl border border-[#684631] bg-[#2a1811] px-4 focus-within:border-[#c06b1b]">
                    <Phone
                      size={19}
                      className="mr-3 text-[#c06b1b]"
                    />

                    <input
                      id="register-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      maxLength={10}
                      placeholder="Enter your phone number"
                      value={form.phone}
                      onChange={(e) =>
                        handleInputChange(
                          {
                            ...e,
                            target: {
                              ...e.target,
                              value: e.target.value.replace(/\D/g, ""),
                            },
                          } as ChangeEvent<HTMLInputElement>,
                          "phone"
                        )
                      }
                      disabled={loading}
                      required
                      className="w-full bg-transparent py-4 text-[#f5e1ca] outline-none placeholder:text-[#927769]"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="register-password"
                    className="mb-2 block text-sm font-medium text-[#f1dfcd]"
                  >
                    Password
                  </label>

                  <div className="flex items-center rounded-xl border border-[#684631] bg-[#2a1811] px-4 focus-within:border-[#c06b1b]">
                    <Lock
                      size={19}
                      className="mr-3 text-[#c06b1b]"
                    />

                    <input
                      id="register-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Create a password"
                      value={form.password}
                      onChange={(e) =>
                        handleInputChange(e, "password")
                      }
                      disabled={loading}
                      required
                      className="w-full bg-transparent py-4 text-[#f5e1ca] outline-none placeholder:text-[#927769]"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="ml-2 text-[#a88d7a] hover:text-[#e1b78f]"
                    >
                      {showPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Register */}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#b75d08] py-4 font-semibold text-white transition hover:bg-[#cf7319] disabled:cursor-not-allowed disabled:bg-gray-600"
                >
                  {loading ? "Registering..." : "Create Account"}

                  {!loading && <ArrowRight size={19} />}
                </button>
              </form>

              {/* Login */}
              <p className="mt-7 text-center text-sm text-[#a88d7a]">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[#d27a25] hover:underline"
                >
                  Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
