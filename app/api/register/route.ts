
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/app/lib/prisma";

type RegisterBody = {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  password?: unknown;
};

export async function POST(request: NextRequest) {
  try {
    let body: RegisterBody;

    try {
      body = (await request.json()) as RegisterBody;
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request body",
        },
        { status: 400 }
      );
    }

    const { name, email, phone, password } = body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof phone !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "All fields are required",
        },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = name.trim();

    let normalizedPhone = phone.trim().replace(/\D/g, "");

    if (/^\d{10}$/.test(normalizedPhone)) {
      normalizedPhone = "+91" + normalizedPhone;
    } else if (/^91\d{10}$/.test(normalizedPhone)) {
      normalizedPhone = "+" + normalizedPhone;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email format",
        },
        { status: 400 }
      );
    }

    const phoneRegex = /^\+[1-9]\d{1,14}$/;

    if (!phoneRegex.test(normalizedPhone)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid phone format",
        },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must be at least 6 characters long",
        },
        { status: 400 }
      );
    }

    const existingEmail = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
      select: {
        id: true,
      },
    });

    if (existingEmail) {
      return NextResponse.json(
        {
          success: false,
          message: "Email already exists",
        },
        { status: 409 }
      );
    }

    const existingPhone = await prisma.user.findFirst({
      where: {
        phone: normalizedPhone,
      },
      select: {
        id: true,
      },
    });

    if (existingPhone) {
      return NextResponse.json(
        {
          success: false,
          message: "Phone number already exists",
        },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name: normalizedName,
        email: normalizedEmail,
        phone: normalizedPhone,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        image: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Registration successful",
        data: user,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("REGISTRATION ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
