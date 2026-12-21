
import { prisma } from "@/app/lib/prisma";

export async function createNotification(
  userId: string,
  title: string,
  message: string
) {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId,
        title,
        message,
      },
    });

    return notification;
  } catch (error: unknown) {
    console.error("Error creating notification:", error);
    return null;
  }
}
