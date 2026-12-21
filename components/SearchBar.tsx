
"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Image from "next/image";

type Product = {
  id: string;
  name: string;
  price: number;
  image: string;
  description: string;
  category?: string;
};

type ProductsApiResponse = {
  data?: Product[];
  message?: string;
};

export default function Search() {
  const [item, setItem] = useState("");
  const [prod, setProd] = useState<Product[]>([]);
  const [load, setLoad] = useState(false);

  const router = useRouter();

  // FETCH AND FILTER PRODUCTS
  useEffect(() => {
    const searchTerm = item.trim();

    if (!searchTerm) {
      setProd([]);
      setLoad(false);
      return;
    }

    let isMounted = true;

    const controller = new AbortController();

    const fetching = async () => {
      setLoad(true);

      try {
        const res = await fetch("/api/products", {
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error("Failed to fetch products");
        }

        const data: ProductsApiResponse = await res.json();

        const products = Array.isArray(data.data)
          ? data.data
          : [];

        const searchQuery = searchTerm.toLowerCase();

        const newProducts = products.filter((product) => {
          return (
            product.name.toLowerCase().includes(searchQuery) ||
            product.description.toLowerCase().includes(searchQuery) ||
            product.category?.toLowerCase().includes(searchQuery)
          );
        });

        if (isMounted) {
          setProd(newProducts);
        }
      } catch (error: unknown) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        console.error("Error fetching products:", error);

        if (isMounted) {
          setProd([]);
        }
      } finally {
        if (isMounted) {
          setLoad(false);
        }
      }
    };

    void fetching();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [item]);

  // SEARCH HANDLER
  const handleSearch = () => {
    const searchQuery = item.trim();

    if (!searchQuery) return;

    setLoad(false);
    router.push(`/menu?search=${encodeURIComponent(searchQuery)}`);
  };

  // SELECT PRODUCT
  const handleProductClick = () => {
    handleSearch();
    setProd([]);
  };

  return (
    <div className="relative">
      <div className="flex items-center rounded-lg border border-[#d6c4b5] bg-white">
        <input
          type="text"
          placeholder="Search for products"
          value={item}
          onChange={(event) => setItem(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              handleSearch();
            }

            if (event.key === "Escape") {
              setProd([]);
              setLoad(false);
            }
          }}
          onFocus={() => {
            if (item.trim()) {
              setLoad(true);
            }
          }}
          aria-label="Search products"
          className="
            w-full rounded-lg border border-[#d6c4b5]
            bg-white px-4 py-3 outline-none
            focus:border-[#8b4a24]
          "
        />

        <button
          type="button"
          onClick={handleSearch}
          className="rounded-lg bg-[#8b4a24] px-5 py-3 text-white hover:bg-[#6f381b]"
        >
          Search
        </button>
      </div>

      {/* SEARCH RESULTS */}
      {load && item.trim() && (
        <div
          className="
            absolute left-0 top-full z-50 mt-2 w-full
            overflow-hidden border border-[#eadbc9]
            bg-white/95 shadow-lg backdrop-blur-sm
          "
        >
          {prod.length > 0 ? (
            prod.slice(0, 6).map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={handleProductClick}
                className="
                  flex w-full items-center gap-3
                  px-4 py-3 text-left transition
                  hover:bg-[#f8eee4]
                "
              >
                {product.image ? (
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f3e5d3]">
                    ☕
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate font-medium text-[#3b2115]">
                    {product.name}
                  </p>

                  <p className="text-sm text-[#8b4a24]">
                    ₹{product.price}
                  </p>
                </div>
              </button>
            ))
          ) : (
            <p className="px-4 py-3 text-[#3b2115]">
              No products found
            </p>
          )}
        </div>
      )}
    </div>
  );
}
