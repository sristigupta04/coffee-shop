
"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Package,
  MapPin,
  Phone,
  CreditCard,
  CalendarDays,
  RefreshCw,
  CheckCircle2,
  Clock,
  XCircle,
  ShoppingBag,
} from "lucide-react";

type Order = {
  id: string;
  totalPrice: number;
  status: string;
  createdAt: string;
  address: string;
  phone: string;
  paymentWay: string;
  paymentStatus?: string;
  refundStatus?: string | null;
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

const statuses = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

const statusLabels: Record<string, string> = {
  PENDING: "Order Placed",
  CONFIRMED: "Order Confirmed",
  PREPARING: "Preparing Your Order",
  READY: "Ready for Pickup",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const formatStatus = (status: string) =>
  status.replaceAll("_", " ");

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const formatPrice = (price: number) =>
  `₹${price.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function OrderPage() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // =====================================
  // FETCH ORDER DETAILS
  // =====================================

  const getOrder = useCallback(
    async (showLoader = true) => {
      if (!orderId) {
        setError("Invalid order ID.");
        setLoading(false);
        return;
      }

      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError(null);

      try {
        const res = await fetch(
          `/api/orders/${encodeURIComponent(orderId)}`,
          {
            method: "GET",
            cache: "no-store",
            headers: {
              Accept: "application/json",
            },
          }
        );

        // Safely handle empty or non-JSON responses.
        const responseText = await res.text();

        let data: OrderApiResponse;

        try {
          data = responseText
            ? JSON.parse(responseText)
            : {};
        } catch {
          throw new Error(
            "Invalid server response. Please try again."
          );
        }

        if (!res.ok) {
          throw new Error(
            data.message ||
              (res.status === 401
                ? "Please login to view this order."
                : res.status === 403
                  ? "You are not authorized to view this order."
                  : res.status === 404
                    ? "Order not found."
                    : "Unable to fetch order details.")
          );
        }

        if (!data.success || !data.data) {
          throw new Error(
            data.message || "Order details could not be loaded."
          );
        }

        setOrder(data.data);
        setError(null);
      } catch (err: unknown) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while fetching order details."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [orderId]
  );

  useEffect(() => {
    void getOrder();

  }, [getOrder]);

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f3ed] px-5">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#e5d4c5] border-t-[#8b4a24]" />

          <h2 className="mt-5 text-xl font-bold text-[#3b2115]">
            Loading Your Order
          </h2>

          <p className="mt-2 text-sm text-[#80695b]">
            Please wait while we fetch your order details.
          </p>
        </div>
      </main>
    );
  }

  // =====================================
  // ERROR
  // =====================================

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f3ed] px-5 py-12">
        <div className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-lg">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
            <XCircle size={34} className="text-red-500" />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-[#3b2115]">
            Unable to Load Order
          </h1>

          <p className="mt-3 break-words text-[#80695b]">
            {error}
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">

            <button
              type="button"
              onClick={() => void getOrder()}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#8b4a24] px-6 py-3 font-semibold text-white transition hover:bg-[#69351a]"
            >
              <RefreshCw size={18} />
              Try Again
            </button>

            <Link
              href="/"
              className="flex items-center justify-center gap-2 rounded-xl border border-[#e5d4c5] px-6 py-3 font-semibold text-[#3b2115] transition hover:bg-[#faf5ef]"
            >
              <ArrowLeft size={18} />
              Back Home
            </Link>

          </div>
        </div>
      </main>
    );
  }

  // =====================================
  // NOT FOUND
  // =====================================

  if (!order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f3ed] px-5">
        <div className="rounded-3xl bg-white p-10 text-center shadow-lg">

          <Package
            size={50}
            className="mx-auto text-[#b75d08]"
          />

          <h1 className="mt-5 text-2xl font-bold text-[#3b2115]">
            Order Not Found
          </h1>

          <p className="mt-2 text-[#80695b]">
            We could not find the requested order.
          </p>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#8b4a24] px-6 py-3 font-semibold text-white"
          >
            <ArrowLeft size={18} />
            Back Home
          </Link>

        </div>
      </main>
    );
  }

  // =====================================
  // ORDER STATUS
  // =====================================

  const currentIndex = statuses.indexOf(order.status);
  const isCancelled = order.status === "CANCELLED";
  const isDelivered = order.status === "DELIVERED";

  const itemSubtotal = order.items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <main className="min-h-screen bg-[#f8f3ed] px-4 py-8 sm:px-6">

      <div className="mx-auto max-w-5xl">

        {/* HEADER */}

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <Link
              href="/"
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-[#8b4a24] hover:underline"
            >
              <ArrowLeft size={17} />
              Back to Home
            </Link>

            <h1 className="text-3xl font-bold text-[#3b2115] sm:text-4xl">
              Order Details
            </h1>

            <p className="mt-2 break-all text-sm text-[#80695b]">
              Order ID: {order.id}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void getOrder(false)}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-xl border border-[#d8c4b3] bg-white px-4 py-3 text-sm font-semibold text-[#3b2115] transition hover:bg-[#faf5ef] disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh Order"}
          </button>

        </div>

        {/* ORDER STATUS CARD */}

        <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div>
              <p className="text-sm text-[#80695b]">
                Current Order Status
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#3b2115]">
                {statusLabels[order.status] || formatStatus(order.status)}
              </h2>
            </div>

            <span
              className={`rounded-full px-5 py-2 text-sm font-bold ${
                isCancelled
                  ? "bg-red-100 text-red-700"
                  : isDelivered
                    ? "bg-green-100 text-green-700"
                    : "bg-orange-100 text-orange-800"
              }`}
            >
              {formatStatus(order.status)}
            </span>

          </div>

          <div className="mt-5 flex flex-wrap gap-5 text-sm text-[#80695b]">

            <span className="flex items-center gap-2">
              <CalendarDays size={17} />
              {formatDate(order.createdAt)}
            </span>

            <span className="flex items-center gap-2">
              <ShoppingBag size={17} />
              {order.items.length} Products
            </span>

          </div>

          {/* TRACKING */}

          <div className="mt-9 border-t border-[#eee4da] pt-7">

            <h2 className="text-xl font-bold text-[#3b2115]">
              <span className="inline-flex items-center gap-2">
                <Package size={22} />
                Order Tracking
              </span>
            </h2>

            {isCancelled ? (
              <div className="mt-6 flex items-start gap-3 rounded-xl bg-red-50 p-5 text-red-700">
                <XCircle size={24} className="shrink-0" />

                <div>
                  <p className="font-bold">
                    This order has been cancelled.
                  </p>

                  <p className="mt-1 text-sm">
                    Please contact our support team if you need assistance.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-7 space-y-0">

                {statuses.map((status, index) => {
                  const completed = index <= currentIndex;
                  const current = index === currentIndex;
                  const last = index === statuses.length - 1;

                  return (
                    <div
                      key={status}
                      className="flex gap-4"
                    >

                      <div className="flex flex-col items-center">

                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                            completed
                              ? "bg-[#3b2115] text-white"
                              : "bg-[#eee4da] text-[#80695b]"
                          }`}
                        >
                          {completed ? (
                            <CheckCircle2 size={21} />
                          ) : (
                            <Clock size={19} />
                          )}
                        </div>

                        {!last && (
                          <div
                            className={`my-1 h-10 w-0.5 ${
                              index < currentIndex
                                ? "bg-[#8b4a24]"
                                : "bg-[#e5d4c5]"
                            }`}
                          />
                        )}

                      </div>

                      <div className="pb-8 pt-1">

                        <p
                          className={`font-semibold ${
                            completed
                              ? "text-[#3b2115]"
                              : "text-[#a18d7f]"
                          }`}
                        >
                          {statusLabels[status]}
                        </p>

                        {current && (
                          <p className="mt-1 text-sm font-medium text-[#8b4a24]">
                            Your order is currently at this stage.
                          </p>
                        )}

                      </div>

                    </div>
                  );
                })}

              </div>
            )}

          </div>

          {/* ORDER INFORMATION */}

          <div className="mt-3 grid gap-5 border-t border-[#eee4da] pt-7 sm:grid-cols-2">

            <div className="flex items-start gap-3">
              <CreditCard
                size={21}
                className="mt-1 text-[#8b4a24]"
              />

              <div>
                <p className="text-sm text-[#80695b]">
                  Payment Method
                </p>

                <p className="mt-1 font-semibold text-[#3b2115]">
                  {order.paymentWay || "Not available"}
                </p>

                {order.paymentStatus && (
                  <p className="mt-1 text-sm text-[#80695b]">
                    Payment: {formatStatus(order.paymentStatus)}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone
                size={21}
                className="mt-1 text-[#8b4a24]"
              />

              <div>
                <p className="text-sm text-[#80695b]">
                  Contact Phone
                </p>

                <p className="mt-1 font-semibold text-[#3b2115]">
                  {order.phone || "Not available"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 sm:col-span-2">
              <MapPin
                size={21}
                className="mt-1 text-[#8b4a24]"
              />

              <div>
                <p className="text-sm text-[#80695b]">
                  Delivery Address
                </p>

                <p className="mt-1 font-semibold text-[#3b2115]">
                  {order.address || "Not available"}
                </p>
              </div>
            </div>

            {order.refundStatus && (
              <div className="sm:col-span-2">
                <p className="text-sm text-[#80695b]">
                  Refund Status
                </p>

                <p className="mt-1 font-semibold text-[#3b2115]">
                  {formatStatus(order.refundStatus)}
                </p>
              </div>
            )}

          </div>

          {/* ORDER ITEMS */}

          <div className="mt-8 border-t border-[#eee4da] pt-7">

            <h2 className="text-xl font-bold text-[#3b2115]">
              Ordered Products
            </h2>

            <div className="mt-5 divide-y divide-[#eee4da]">

              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center gap-4 py-5 sm:flex-nowrap"
                >

                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#f5ede5]">

                    <Image
                      src={item.product.image || "/placeholder.png"}
                      alt={item.product.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />

                  </div>

                  <div className="min-w-0 flex-1">

                    <h3 className="font-bold text-[#3b2115]">
                      {item.product.name}
                    </h3>

                    <p className="mt-1 text-sm text-[#80695b]">
                      Quantity: {item.quantity}
                    </p>

                    <p className="mt-1 text-sm text-[#80695b]">
                      Unit Price: {formatPrice(item.price)}
                    </p>

                  </div>

                  <p className="font-bold text-[#3b2115]">
                    {formatPrice(item.price * item.quantity)}
                  </p>

                </div>
              ))}

              {order.items.length === 0 && (
                <p className="py-6 text-center text-[#80695b]">
                  No products found in this order.
                </p>
              )}

            </div>

          </div>

          {/* TOTAL */}

          <div className="mt-6 border-t border-[#eee4da] pt-6">

            <div className="flex justify-between text-sm text-[#80695b]">
              <span>Items Subtotal</span>
              <span>{formatPrice(itemSubtotal)}</span>
            </div>

            <div className="mt-4 flex items-center justify-between text-xl font-bold text-[#3b2115]">
              <span>Order Total</span>
              <span>{formatPrice(order.totalPrice)}</span>
            </div>

          </div>

        </section>

        {/* FOOTER */}

        <div className="mt-7 rounded-2xl bg-[#3b2115] p-6 text-center text-[#f5e1ca]">

          <h3 className="text-lg font-bold">
            Thank you for choosing BrewBites!
          </h3>

          <p className="mt-2 text-sm text-[#d8bca5]">
            We appreciate your order. Enjoy every sip!
          </p>

          <Link
            href="/menu"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#b75d08] px-6 py-3 font-semibold text-white transition hover:bg-[#cf7319]"
          >
            Explore Menu
            <ArrowLeft size={17} className="rotate-180" />
          </Link>

        </div>

      </div>
    </main>
  );
}
