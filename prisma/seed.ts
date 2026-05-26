import { prisma } from "../src/lib/db";

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: { name: "Demo User", role: "ADMIN" },
    create: { email: "demo@example.com", name: "Demo User", role: "ADMIN" },
  });

  await prisma.creditAccount.upsert({
    where: { userId: user.id },
    update: { balanceMicros: BigInt(50_000_000), frozenBalanceMicros: BigInt(0) },
    create: { userId: user.id, balanceMicros: BigInt(50_000_000), frozenBalanceMicros: BigInt(0) },
  });

  await prisma.agentConfig.upsert({
    where: { id: "mock-opening-agent" },
    update: {
      displayName: "Mock Opening Agent",
      version: "0.1.0",
      workingDir: process.cwd(),
      command: "node scripts/mock-agent.ts",
      enabled: true,
      timeoutMs: 120000,
    },
    create: {
      id: "mock-opening-agent",
      displayName: "Mock Opening Agent",
      version: "0.1.0",
      workingDir: process.cwd(),
      command: "node scripts/mock-agent.ts",
      enabled: true,
      timeoutMs: 120000,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
