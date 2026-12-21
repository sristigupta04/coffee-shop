
"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import Link from "next/link";

type Profile = {
  id?: string;
  name: string;
  email: string;
  phone: string;
  image: string;
};

type ProfileApiResponse = {
  success?: boolean;
  message?: string;
  data?: Profile;
};

export default function Profile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const getProfile = async () => {
      try {
        const res = await fetch("/api/profile", {
          credentials: "include",
          cache: "no-store",
        });

        const data: ProfileApiResponse = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch profile");
        }

        if (isMounted) {
          setProfile(data.data ?? null);
        }
      } catch (error: unknown) {
        console.error("PROFILE ERROR:", error);

        if (isMounted) {
          setMessage(
            error instanceof Error
              ? error.message
              : "Failed to fetch profile"
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void getProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!profile) return;

    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = async () => {
    if (!profile) return;

    if (!profile.name.trim()) {
      setMessage("Name is required");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          name: profile.name,
          phone: profile.phone,
          image: profile.image,
        }),
      });

      const data: ProfileApiResponse = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || "Failed to update profile"
        );
      }

      if (data.data) {
        setProfile(data.data);
      }

      setEditing(false);
      setMessage("Profile updated successfully");

      setPhotoPreview(null);

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error: unknown) {
      console.error("PROFILE UPDATE ERROR:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Failed to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file || !profile) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image file");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must be less than 5 MB");
      e.target.value = "";
      return;
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const imageUrl = URL.createObjectURL(file);

    previewUrlRef.current = imageUrl;
    setPhotoPreview(imageUrl);
    setEditing(true);
    setMessage("");
  };

  const handleCancel = () => {
    setEditing(false);
    setPhotoPreview(null);
    setMessage("");

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f8f3ed] p-10">
        <div className="mx-auto max-w-3xl rounded-3xl bg-white p-10 text-center">
          Loading profile...
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-[#f8f3ed] p-10">
        <div className="mx-auto max-w-3xl rounded-3xl bg-white p-10 text-center">
          <p className="text-red-600">
            {message || "Profile not found"}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f3ed] px-4 py-10 md:px-10 lg:px-16">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/settings"
          className="text-sm font-medium text-[#806654]"
        >
          ← Back to Settings
        </Link>

        <h1 className="mt-5 text-4xl font-bold text-[#3b2115]">
          Profile
        </h1>

        <p className="mt-2 text-[#806654]">
          Manage your profile information and settings.
        </p>

        <div className="mt-8 rounded-3xl bg-white p-6 shadow-sm md:p-8">
          {/* PHOTO */}
          <div className="flex flex-col items-center border-b border-[#eee4da] pb-8">
            {photoPreview || profile.image ? (
              <Image
                src={photoPreview || profile.image}
                alt="Profile"
                width={96}
                height={96}
                unoptimized={Boolean(photoPreview)}
                className="h-24 w-24 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#dfe9dc] text-4xl font-bold text-[#3b2115]">
                {profile.name?.charAt(0).toUpperCase() || "U"}
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoChange}
            />

            <button
              type="button"
              onClick={handlePhotoClick}
              className="mt-4 rounded-xl bg-[#dfe9dc] px-5 py-2 text-sm font-semibold text-[#3b2115] hover:bg-[#cfdcc9]"
            >
              Change Photo
            </button>

            {photoPreview && (
              <p className="mt-2 text-xs text-[#806654]">
                Preview only. Photo upload is not connected yet.
              </p>
            )}
          </div>

          {/* NAME */}
          <div className="mt-8 space-y-6">
            <div>
              <label
                htmlFor="profile-name"
                className="mb-2 block text-sm font-semibold text-[#3b2115]"
              >
                Full Name
              </label>

              <input
                id="profile-name"
                type="text"
                name="name"
                value={profile.name || ""}
                onChange={handleChange}
                readOnly={!editing}
                className="w-full rounded-xl border border-[#dfd2c5] bg-[#faf7f3] px-4 py-3 text-[#3b2115] outline-none focus:border-[#6f4e37]"
              />
            </div>

            {/* EMAIL */}
            <div>
              <label
                htmlFor="profile-email"
                className="mb-2 block text-sm font-semibold text-[#3b2115]"
              >
                Email Address
              </label>

              <input
                id="profile-email"
                type="email"
                value={profile.email || ""}
                readOnly
                className="w-full rounded-xl border border-[#dfd2c5] bg-[#faf7f3] px-4 py-3 text-[#3b2115] outline-none"
              />
            </div>

            {/* PHONE */}
            <div>
              <label
                htmlFor="profile-phone"
                className="mb-2 block text-sm font-semibold text-[#3b2115]"
              >
                Phone Number
              </label>

              <input
                id="profile-phone"
                type="tel"
                name="phone"
                value={profile.phone || ""}
                onChange={handleChange}
                readOnly={!editing}
                className="w-full rounded-xl border border-[#dfd2c5] bg-[#faf7f3] px-4 py-3 text-[#3b2115] outline-none focus:border-[#6f4e37]"
              />
            </div>
          </div>

          {/* MESSAGE */}
          {message && (
            <p className="mt-5 text-center text-sm font-medium text-[#6f4e37]">
              {message}
            </p>
          )}

          {/* BUTTONS */}
          <div className="mt-8 flex flex-col gap-3 border-t border-[#eee4da] pt-6 sm:flex-row sm:justify-end">
            {!editing ? (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="rounded-xl border border-[#cdbba9] px-6 py-3 text-sm font-semibold text-[#3b2115] hover:bg-[#f8f3ed]"
              >
                Edit Profile
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="rounded-xl border border-[#cdbba9] px-6 py-3 text-sm font-semibold text-[#3b2115] disabled:opacity-50"
              >
                Cancel
              </button>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={!editing || saving}
              className="rounded-xl bg-[#3b2115] px-6 py-3 text-sm font-semibold text-white hover:bg-[#542f20] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
