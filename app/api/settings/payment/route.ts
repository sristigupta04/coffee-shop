
import { NextResponse, NextRequest } from "next/server";
import { getcurrentuser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { createactive } from "@/app/lib/activity";

type PaymentMethodBody = {
  type?: unknown;
  name?: unknown;
  details?: unknown;
  cardNumber?: unknown;
};

const allowedTypes = ["UPI", "CARD", "CASH"] as const;

export async function GET() {
  try {
    const user = await getcurrentuser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const payment = await prisma.paymentMethod.findMany({
      where: {
        userId: user.id,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: payment,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("PAYMENT METHOD GET ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getcurrentuser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    let body: PaymentMethodBody;

    try {
      body = (await req.json()) as PaymentMethodBody;
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request body" },
        { status: 400 }
      );
    }

    const { type, name, details, cardNumber } = body;

    if (
      typeof type !== "string" ||
      typeof name !== "string" ||
      typeof details !== "string" ||
      typeof cardNumber !== "string" ||
      !type.trim() ||
      !name.trim() ||
      !details.trim() ||
      !cardNumber.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "Missing or invalid required fields" },
        { status: 400 }
      );
    }

    if (!allowedTypes.includes(type as (typeof allowedTypes)[number])) {
      return NextResponse.json(
        { success: false, message: "Invalid payment method" },
        { status: 400 }
      );
    }

    const existingCount = await prisma.paymentMethod.count({
      where: {
        userId: user.id,
      },
    });

    const payment = await prisma.paymentMethod.create({
      data: {
        userId: user.id,
        type,
        name: name.trim(),
        details: details.trim(),
        cardNumber: cardNumber.trim(),
        isActive: existingCount === 0,
      },
    });

    await createactive(
      user.id,
      "Added payment method",
      `User added a new payment method: ${type} - ${name.trim()}`
    );

    return NextResponse.json(
      {
        success: true,
        data: payment,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("PAYMENT METHOD POST ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
