
"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import {
  Heart,
  Home,
  Coffee,
  LogIn,
  Settings,
  ShoppingCart,
} from "lucide-react";

import Search from "@/components/SearchBar";

type CartItem = {
  quantity: number;
};

type CartApiResponse = {
  data?: {
    items?: CartItem[];
  };
  message?: string;
};

type WishlistItem = {
  productId: string;
};

type WishlistApiResponse = {
  wishlist?: WishlistItem[];
  message?: string;
};

export default function Navbar() {
  const pathname = usePathname();

  const [wishlistcount, setWishlistcount] = useState(0);
  const [cartcount, setCartcount] = useState(0);

  const { status, data: session } = useSession();

  const userId = session?.user?.id;
  const isAdminRoute = pathname.startsWith("/admin");

  // CART AND WISHLIST COUNTS
  useEffect(() => {
    if (isAdminRoute) {
      return;
    }

    let isMounted = true;

    const update = async () => {
      if (status !== "authenticated" || !userId) {
        if (isMounted) {
          setCartcount(0);
        }
        return;
      }

      try {
        const res = await fetch(`/api/cart/${userId}`, {
          credentials: "include",
          cache: "no-store",
        });

        if (!res.ok) {
          return;
        }

        const data: CartApiResponse = await res.json();

        const items = Array.isArray(data.data?.items)
          ? data.data.items
          : [];

        const count = items.reduce(
          (acc, item) => acc + (item.quantity || 0),
          0
        );

        if (isMounted) {
          setCartcount(count);
        }
      } catch (error: unknown) {
        console.error("Error fetching cart items:", error);

        if (isMounted) {
          setCartcount(0);
        }
      }
    };

    const updateWishlistCount = async () => {
      if (status !== "authenticated" || !userId) {
        if (isMounted) {
          setWishlistcount(0);
        }
        return;
      }

      try {
        const res = await fetch("/api/wishlist", {
          cache: "no-store",
        });

        if (!res.ok) {
          return;
        }

        const data: WishlistApiResponse = await res.json();

        const count = Array.isArray(data.wishlist)
          ? data.wishlist.length
          : 0;

        if (isMounted) {
          setWishlistcount(count);
        }
      } catch (error: unknown) {
        console.error("Error fetching wishlist count:", error);

        if (isMounted) {
          setWishlistcount(0);
        }
      }
    };

    void update();
    void updateWishlistCount();

    const handleCartUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<unknown>;

      if (typeof customEvent.detail === "number") {
        setCartcount(customEvent.detail);
      } else {
        void update();
      }
    };

    const handleWishlistUpdate = () => {
      void updateWishlistCount();
    };

    window.addEventListener("cartUpdated", handleCartUpdate);
    window.addEventListener("wishlistUpdated", handleWishlistUpdate);

    return () => {
      isMounted = false;

      window.removeEventListener("cartUpdated", handleCartUpdate);
      window.removeEventListener("wishlistUpdated", handleWishlistUpdate);
    };
  }, [status, userId, isAdminRoute]);

  // HIDE CUSTOMER NAVBAR
  if (isAdminRoute || pathname === "/login") {
    return null;
  }

  // CUSTOMER NAVBAR
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-[#eadbc9] bg-[#fffaf3] shadow-sm">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-10">

        {/* LOGO */}
        <Link href="/" className="flex items-center">
          <Image
            src="/logo.jpg"
            alt="Coffee Shop"
            width={160}
            height={60}
            priority
            className="h-12 w-auto object-contain"
          />
        </Link>

        {/* NAVIGATION */}
        <div className="flex items-center gap-3">

          <NavItem
            href="/"
            icon={<Home size={18} />}
            text="Home"
          />

          <NavItem
            href="/menu"
            icon={<Coffee size={18} />}
            text="Menu"
          />

          {/* SEARCH */}
          <Search />

          {/* SETTINGS */}
          <NavItem
            href="/settings"
            icon={<Settings size={18} />}
            text="Settings"
          />

          {/* CART */}
          <Link
            href="/cart"
            aria-label={`Shopping cart, ${cartcount} items`}
            className="relative rounded-xl p-3 text-[#4b2e1f] transition hover:bg-[#f3e5d3]"
          >
            <ShoppingCart size={21} />

            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#a85d25] text-xs font-bold text-white">
              {cartcount}
            </span>
          </Link>

          {/* WISHLIST */}
          <Link
            href="/wishlist"
            aria-label={`Wishlist, ${wishlistcount} items`}
            className="relative rounded-xl p-3 text-[#4b2e1f] transition hover:bg-[#f3e5d3]"
          >
            <Heart size={22} className="h-5 w-5" />

            {wishlistcount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#a85d25] text-xs font-bold text-white">
                {wishlistcount}
              </span>
            )}
          </Link>

          {/* LOGIN */}
          <Link
            href="/login"
            className="ml-2 flex items-center gap-2 rounded-xl bg-[#8b4a24] px-5 py-2.5 font-medium text-white transition hover:bg-[#6f381b]"
          >
            <LogIn size={18} />
            Login
          </Link>

        </div>
      </div>
    </nav>
  );
}

// NAV ITEM
function NavItem({
  href,
  icon,
  text,
}: {
  href: string;
  icon: ReactNode;
  text: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 rounded-xl px-4 py-2.5 font-medium text-[#4b2e1f] transition hover:bg-[#f3e5d3] hover:text-[#8b4a24]"
    >
      {icon}
      <span>{text}</span>
    </Link>
  );
}
