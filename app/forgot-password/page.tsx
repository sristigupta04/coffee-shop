
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Mail, ArrowRight } from "lucide-react";

type ForgotPasswordResponse = {
  message?: string;
};

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) {
      setMessage("Please enter your email.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
        }),
      });

      const data =
        (await res.json()) as ForgotPasswordResponse;

      if (!res.ok) {
        throw new Error(
          data.message || "Failed to send reset email"
        );
      }

      setMessage(data.message || "Password reset link sent successfully.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#120805]">
      {/* BACKGROUND */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/coffee-login.jpg')",
        }}
      />

      <div className="absolute inset-0 bg-black/50" />

      {/* CONTENT */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-6 py-10">
        <div className="w-full max-w-md rounded-[30px] border border-[#704326] bg-[#21120c]/95 p-8 shadow-2xl sm:p-10">
          {/* BACK TO LOGIN */}
          <Link
            href="/login"
            className="mb-8 inline-flex items-center gap-2 text-sm text-[#bda493] transition hover:text-[#d27a25]"
          >
            <ArrowLeft size={17} />
            Back to Login
          </Link>

          {/* LOGO */}
          <Image
            src="/logo.jpg"
            alt="Coffee Shop"
            width={160}
            height={80}
            priority
            className="mx-auto mb-7 h-16 w-auto rounded-xl object-contain"
          />

          {/* HEADING */}
          <div className="mb-8 text-center">
            <h1 className="font-(family-name:--font-playfair) text-4xl font-bold text-[#f5e1ca]">
              Forgot Password?
            </h1>

            <p className="mt-3 text-sm leading-6 text-[#bda493]">
              Enter your email address and we&apos;ll help you reset your password.
            </p>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="forgot-email"
                className="mb-2 block text-sm font-medium text-[#f1dfcd]"
              >
                Email
              </label>

              <div className="flex items-center rounded-xl border border-[#684631] bg-[#2a1811] px-4 focus-within:border-[#c06b1b]">
                <Mail
                  size={19}
                  className="mr-3 shrink-0 text-[#c06b1b]"
                />

                <input
                  id="forgot-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                  disabled={loading}
                  className="w-full bg-transparent py-4 text-[#f5e1ca] outline-none placeholder:text-[#927769] disabled:opacity-60"
                />
              </div>
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#b75d08] py-4 font-semibold text-white transition hover:bg-[#cf7319] disabled:cursor-not-allowed disabled:bg-gray-600"
            >
              {loading ? "Sending..." : "Send Reset Link"}

              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          {/* MESSAGE */}
          {message && (
            <p
              role="status"
              aria-live="polite"
              className="mt-5 rounded-xl bg-[#2a1811] px-4 py-3 text-center text-sm text-[#d9b99e]"
            >
              {message}
            </p>
          )}

          {/* LOGIN LINK */}
          <p className="mt-7 text-center text-sm text-[#a88d7a]">
            Remember your password?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#d27a25] hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
