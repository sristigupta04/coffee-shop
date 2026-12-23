
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";

type Order = {
  id: string;
  totalPrice: number;
  status: string;
  createdAt: string;
  address: string;
  phone: string;
  paymentWay: string;
  items: {
    id: string;
    quantity: number;
    price: number;
    product: {
      name: string;
      image: string;
    };
  }[];
};

type OrderApiResponse = {
  success?: boolean;
  data?: Order;
  message?: string;
};

export default function OrderPage() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const getOrder = async () => {
      try {
        const res = await fetch(
          `/api/orders/${encodeURIComponent(orderId)}`
        );

        const data: OrderApiResponse = await res.json();

        if (!res.ok) {
          throw new Error(
            data.message || `Request failed with status ${res.status}`
          );
        }

        if (!cancelled) {
          setOrder(data.data ?? null);
          setError(null);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while fetching order details."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (orderId) {
      void getOrder();
    }

    return () => {
      cancelled = true;
    };
  }, [orderId]);

  if (loading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-between p-24">
        <h1>Loading...</h1>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-between p-24">
        <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-[#3b2115]">
            Error: {error}
          </h1>

          <p className="mt-2 text-[#80695b]">
            Unable to fetch order details. Please try again later.
          </p>
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-between p-24">
        <h1>Order not found</h1>
      </main>
    );
  }

  const statuses = [
    "PENDING",
    "CONFIRMED",
    "PREPARING",
    "READY",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
  ];

  const currentIndex = statuses.indexOf(order.status);

  return (
    <main className="min-h-screen bg-[#f8f3ed] p-6">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-4xl font-bold text-[#3b2115]">
          Order Details
        </h1>

        <p className="mt-2 text-[#80695b]">
          Order ID: {order.id}
        </p>

        <div className="mt-8 rounded-2xl bg-white p-6 shadow">
          <div className="flex justify-between">
            <span>Status</span>
            <span className="font-semibold">{order.status}</span>
          </div>

          <div className="mt-3 flex justify-between">
            <span>Date</span>
            <span>
              {new Date(order.createdAt).toLocaleDateString()}
            </span>
          </div>

          {/* Order Tracking */}
          <div className="mt-8 border-t pt-6">
            <h2 className="text-xl font-bold text-[#3b2115]">
              Order Tracking
            </h2>

            {order.status === "CANCELLED" ? (
              <div className="mt-5 rounded-xl bg-red-50 p-4 text-red-600">
                ❌ This order has been cancelled.
              </div>
            ) : (
              <div className="mt-6 space-y-5">
                {statuses.map((status, index) => {
                  const completed = index <= currentIndex;

                  return (
                    <div
                      key={status}
                      className="flex items-center gap-4"
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                          completed
                            ? "bg-[#3b2115] text-white"
                            : "bg-[#eee4da] text-[#80695b]"
                        }`}
                      >
                        {completed ? "✓" : index + 1}
                      </div>

                      <div>
                        <p
                          className={`font-semibold ${
                            completed
                              ? "text-[#3b2115]"
                              : "text-[#80695b]"
                          }`}
                        >
                          {status.replaceAll("_", " ")}
                        </p>

                        {index === currentIndex && (
                          <p className="text-sm text-[#8b4a24]">
                            Current status
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Order Information */}
          <div className="mt-6 grid gap-4 border-t pt-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-[#80695b]">
                Payment Method
              </p>
              <p className="font-semibold text-[#3b2115]">
                {order.paymentWay}
              </p>
            </div>

            <div>
              <p className="text-sm text-[#80695b]">Phone</p>
              <p className="font-semibold text-[#3b2115]">
                {order.phone}
              </p>
            </div>

            <div className="sm:col-span-2">
              <p className="text-sm text-[#80695b]">Address</p>
              <p className="font-semibold text-[#3b2115]">
                {order.address}
              </p>
            </div>
          </div>

          <div className="mt-6 flex justify-between">
            <span>
              {new Date(order.createdAt).toLocaleDateString()}
            </span>
          </div>

          {/* Order Items */}
          <div className="mt-6 border-t pt-5">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 border-b py-4"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                  <Image
                    src={item.product.image}
                    alt={item.product.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>

                <div className="flex-1">
                  <h3 className="font-semibold">
                    {item.product.name}
                  </h3>

                  <p className="text-sm text-gray-500">
                    Quantity: {item.quantity}
                  </p>
                </div>

                <p className="font-semibold">
                  ₹{(item.price * item.quantity).toFixed(0)}
                </p>
              </div>
            ))}
          </div>

          {/* Total */}
          <div className="mt-6 flex justify-between text-xl font-bold">
            <span>Total</span>
            <span>₹{order.totalPrice.toFixed(0)}</span>
          </div>
        </div>
      </div>
    </main>
  );
}
