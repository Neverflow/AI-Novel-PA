"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";

const GrantCreditSchema = z.object({
  userId: z.string().min(1),
  amountMicros: z.coerce.number().int().positive(),
});

export async function grantCreditsAction(formData: FormData) {
  const input = GrantCreditSchema.parse({
    userId: formData.get("userId"),
    amountMicros: formData.get("amountMicros"),
  });

  await prisma.$transaction(async (tx) => {
    const account = await tx.creditAccount.findUniqueOrThrow({
      where: { userId: input.userId },
    });

    await tx.creditAccount.update({
      where: { userId: input.userId },
      data: { balanceMicros: account.balanceMicros + BigInt(input.amountMicros) },
    });

    await tx.ledgerEntry.create({
      data: {
        userId: input.userId,
        type: "GRANT",
        amountMicros: BigInt(input.amountMicros),
        reason: "Admin test credit grant",
        metadata: {},
      },
    });
  });

  revalidatePath("/admin");
  revalidatePath("/admin/users");
}
