
import { prisma } from "@/app/lib/prisma";
import { auth } from "@/auth";

export async function getcurrentuser() {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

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
