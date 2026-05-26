import { prisma } from "@/lib/db";

export async function getCurrentUser() {
  const email = process.env.MOCK_USER_EMAIL ? process.env.MOCK_USER_EMAIL : "demo@example.com";
  const user = await prisma.user.findUnique({
    where: { email },
    include: { creditAccount: true },
  });

  if (!user) {
    throw new Error(`Mock user not found: ${email}`);
  }

  return user;
}
