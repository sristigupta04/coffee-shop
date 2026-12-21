
"use client";

import Image from "next/image";

type Props = {
  image: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  totalPrice: number;
  removeitem: () => void;
  onincrease: () => void;
  ondecrease: () => void;
};

export default function CartItem({
  image,
  name,
  category,
  price,
  quantity,
  totalPrice,
  removeitem,
  onincrease,
  ondecrease,
}: Props) {
  return (
    <div className="mb-5 flex flex-col gap-5 rounded-xl bg-white p-5 shadow-md sm:flex-row sm:items-center sm:justify-between">
      {/* Image */}
      <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-lg">
        <Image
          src={image || "/placeholder.png"}
          alt={name}
          fill
          sizes="112px"
          className="object-cover"
        />
      </div>

      {/* Product Details */}
      <div className="min-w-0 flex-1 sm:ml-2">
        <h2 className="text-xl font-bold text-[#3b2115] sm:text-2xl">
          {name}
        </h2>

        <p className="text-gray-500">{category}</p>

        <p className="mt-2 font-semibold">
          Price: ₹{price}
        </p>

        <p className="mt-1">
          Quantity: {quantity}
        </p>

        <p className="mt-1 font-bold text-amber-700">
          Total: ₹{totalPrice}
        </p>
      </div>

      {/* Quantity Buttons */}
      <div className="mt-3 flex items-center gap-3 sm:mt-0">
        <button
          type="button"
          onClick={ondecrease}
          disabled={quantity <= 1}
          aria-label={`Decrease quantity of ${name}`}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#9a4f24] text-white hover:bg-[#7a3620] disabled:cursor-not-allowed disabled:opacity-50"
        >
          -
        </button>

        <span className="w-6 text-center font-semibold text-[#3b2115]">
          {quantity}
        </span>

        <button
          type="button"
          onClick={onincrease}
          aria-label={`Increase quantity of ${name}`}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#9a4f24] text-white hover:bg-[#7a3620]"
        >
          +
        </button>
      </div>

      {/* Remove Button */}
      <button
        type="button"
        onClick={removeitem}
        aria-label={`Remove ${name} from cart`}
        className="rounded-lg bg-red-500 px-4 py-2 text-white hover:bg-red-600"
      >
        Remove
      </button>
    </div>
  );
}
