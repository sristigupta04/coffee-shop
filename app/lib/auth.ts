
import { prisma } from "@/app/lib/prisma";
import { auth } from "@/auth";

// ==========================================
// GET CURRENT LOGGED-IN USER
// ==========================================

export async function getcurrentuser() {
  const session = await auth();

  // User is not logged in
  if (!session?.user?.id) {
    return null;
  }

  // Fetch actual user from database
  const user = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },

    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      phone: true,
    },
  });

  return user;
}
