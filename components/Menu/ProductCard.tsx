
"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { Heart } from "lucide-react";

type Product = {
  id: string;
  image: string;
  name: string;
  description: string;
  price: string;
};

type CategoryProduct = {
  product: Product;
};

type WishlistItem = {
  productId: string;
};

type WishlistApiResponse = {
  data?: WishlistItem[];
  message?: string;
};

export default function Product({ product }: CategoryProduct) {
  const [quant, setQuant] = useState(0);
  const [wishlist, setWishlist] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const { image, name, description, price } = product;

  const { status, data: session } = useSession();

  const userId = session?.user?.id;

  // CHECK WISHLIST
  useEffect(() => {
    if (status !== "authenticated" || !userId) {
      setWishlist(false);
      return;
    }

    let isMounted = true;

    const checkWishlist = async () => {
      try {
        const res = await fetch(`/api/wishlist/${product.id}`);

        if (!res.ok) return;

        const response: WishlistApiResponse = await res.json();

        const wishlistItems = Array.isArray(response.data)
          ? response.data
          : [];

        const exists = wishlistItems.some(
          (item) => item.productId === product.id
        );

        if (isMounted) {
          setWishlist(exists);
        }
      } catch (error: unknown) {
        console.error("Error checking wishlist:", error);
      }
    };

    void checkWishlist();

    return () => {
      isMounted = false;
    };
  }, [status, userId, product.id]);

  // INCREASE QUANTITY / ADD TO CART
  const increase = async () => {
    if (status !== "authenticated" || !userId) {
      alert("Please login to add items to cart");
      return;
    }

    if (quant >= 100) return;

    try {
      const newQuant = quant + 1;

      const res = await fetch(`/api/cart/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product.id,
          quantity: newQuant,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to add item to cart");
      }

      setQuant(newQuant);

      window.dispatchEvent(new CustomEvent("cartUpdated"));
    } catch (error: unknown) {
      console.error("Error adding item to cart:", error);
    }
  };

  // DECREASE QUANTITY
  const decrease = () => {
    setQuant((previous) => Math.max(1, previous - 1));
  };

  // TOGGLE WISHLIST
  const toggleWishlist = async () => {
    if (status !== "authenticated" || !userId) {
      alert("Please login to manage wishlist");
      return;
    }

    if (wishlistLoading) return;

    try {
      setWishlistLoading(true);

      const method = wishlist ? "DELETE" : "POST";

      const url = wishlist
        ? `/api/wishlist/${product.id}`
        : "/api/wishlist";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product.id,
        }),
      });

      if (!res.ok) {
        throw new Error(
          wishlist
            ? "Failed to remove item from wishlist"
            : "Failed to add item to wishlist"
        );
      }

      setWishlist(!wishlist);
    } catch (error: unknown) {
      console.error("Error managing wishlist:", error);
    } finally {
      setWishlistLoading(false);
    }
  };

  return (
    <div
      className="
        overflow-hidden rounded-2xl border
        border-[#eadbc9] bg-[#fffaf3] shadow-sm
        transition hover:-translate-y-1 hover:shadow-md
      "
    >
      {/* IMAGE */}
      <div className="relative h-56 w-full overflow-hidden">
        {image ? (
          <Image
            src={image}
            alt={name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-6xl">
            ☕
          </div>
        )}

        {/* WISHLIST BUTTON */}
        <button
          type="button"
          onClick={toggleWishlist}
          disabled={wishlistLoading}
          aria-label={
            wishlist
              ? "Remove from wishlist"
              : "Add to wishlist"
          }
          aria-pressed={wishlist}
          className="
            absolute right-3 top-3
            flex h-10 w-10 items-center justify-center
            rounded-full bg-white/90 shadow-md
            backdrop-blur-sm transition hover:scale-105
            disabled:cursor-not-allowed disabled:opacity-60
          "
        >
          <Heart
            size={21}
            className={
              wishlist
                ? "fill-[#b75d08] text-[#b75d08]"
                : "text-[#6b4630]"
            }
          />
        </button>
      </div>

      {/* CONTENT */}
      <div className="p-5">
        <h3 className="text-lg font-semibold text-[#3b2114]">
          {name}
        </h3>

        {description && (
          <p className="mt-2 line-clamp-2 text-sm text-[#806b5c]">
            {description}
          </p>
        )}

        <p className="mt-3 text-lg font-bold text-[#8b451f]">
          ₹{price}
        </p>

        {/* QUANTITY */}
        <div className="mt-4 flex items-center justify-between">
          <div
            className="
              flex items-center gap-3 rounded-full
              border border-[#dec9b8] bg-white px-2 py-1
            "
          >
            <button
              type="button"
              onClick={decrease}
              disabled={quant <= 1}
              aria-label={`Decrease quantity of ${name}`}
              className="
                flex h-8 w-8 items-center justify-center
                rounded-full bg-[#8b451f] text-white
                disabled:opacity-40
              "
            >
              -
            </button>

            <span className="w-5 text-center font-medium text-[#3b2114]">
              {quant}
            </span>

            <button
              type="button"
              onClick={increase}
              disabled={quant >= 100}
              aria-label={`Increase quantity of ${name}`}
              className="
                flex h-8 w-8 items-center justify-center
                rounded-full bg-[#8b451f] text-white
                disabled:opacity-40
              "
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
