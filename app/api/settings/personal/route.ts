
import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/app/lib/prisma";
import { getcurrentuser } from "@/app/lib/auth";

type PersonalSettingsBody = {
  notificationEnabled?: unknown;
  orderUpdates?: unknown;
  promoEmails?: unknown;
  emailNotifications?: unknown;
};

export async function GET() {
  try {
    const user = await getcurrentuser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const setting = await prisma.user.findUnique({
      where: {
        id: user.id,
      },
      select: {
        notificationEnabled: true,
        orderUpdates: true,
        promoEmails: true,
        emailNotifications: true,
      },
    });

    if (!setting) {
      return NextResponse.json(
        { success: false, message: "User settings not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: setting,
    });
  } catch (error: unknown) {
    console.error("PERSONAL SETTINGS GET ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getcurrentuser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    let body: PersonalSettingsBody;

    try {
      body = (await req.json()) as PersonalSettingsBody;
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request body" },
        { status: 400 }
      );
    }

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid request body" },
        { status: 400 }
      );
    }

    const {
      notificationEnabled,
      orderUpdates,
      promoEmails,
      emailNotifications,
    } = body;

    const settings = {
      notificationEnabled,
      orderUpdates,
      promoEmails,
      emailNotifications,
    };

    const hasInvalidValue = Object.values(settings).some(
      (value) => value !== undefined && typeof value !== "boolean"
    );

    const hasNoValue = Object.values(settings).every(
      (value) => value === undefined
    );

    if (hasInvalidValue || hasNoValue) {
      return NextResponse.json(
        { success: false, message: "Invalid or missing settings" },
        { status: 400 }
      );
    }

    // Build a Prisma-compatible update object.
    const updateData: Prisma.UserUpdateInput = {};

    if (typeof notificationEnabled === "boolean") {
      updateData.notificationEnabled = notificationEnabled;
    }

    if (typeof orderUpdates === "boolean") {
      updateData.orderUpdates = orderUpdates;
    }

    if (typeof promoEmails === "boolean") {
      updateData.promoEmails = promoEmails;
    }

    if (typeof emailNotifications === "boolean") {
      updateData.emailNotifications = emailNotifications;
    }

    const updatedSetting = await prisma.user.update({
      where: {
        id: user.id,
      },
      data: updateData,
      select: {
        notificationEnabled: true,
        orderUpdates: true,
        promoEmails: true,
        emailNotifications: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedSetting,
    });
  } catch (error: unknown) {
    console.error("PERSONAL SETTINGS PUT ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
