import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/mock-session";
import { prisma } from "@/lib/db";
import { OpeningPackageSchema, type OpeningPackage } from "@/lib/opening-package/schema";

export const dynamic = "force-dynamic";

function toMarkdown(artifact: OpeningPackage) {
  return [
    `# ${artifact.titles[0]}`,
    "",
    "## 一句话卖点",
    artifact.logline,
    "",
    "## 简介",
    artifact.synopsis,
    "",
    "## 市场定位",
    `- 题材：${artifact.market_positioning.genre}`,
    `- 目标读者：${artifact.market_positioning.target_readers}`,
    `- 平台适配：${artifact.market_positioning.platform_fit}`,
    "",
    "## 黄金三章",
    ...artifact.sample_chapters.flatMap((chapter) => [
      `### ${chapter.title}`,
      "",
      chapter.content,
      "",
    ]),
  ].join("\n");
}

export async function GET(request: Request, context: { params: Promise<{ jobId: string }> }) {
  const user = await getCurrentUser();
  const { jobId } = await context.params;
  const url = new URL(request.url);
  const format = url.searchParams.get("format") || "json";

  const job = await prisma.job.findFirst({
    where: { id: jobId, userId: user.id },
    include: { artifact: true },
  });

  if (!job?.artifact) {
    return NextResponse.json({ error: "Artifact not found" }, { status: 404 });
  }

  const artifact = OpeningPackageSchema.parse(job.artifact.content);
  if (format === "md") {
    return new Response(toMarkdown(artifact), {
      headers: {
        "content-disposition": `attachment; filename="${job.id}.md"`,
        "content-type": "text/markdown; charset=utf-8",
      },
    });
  }

  return NextResponse.json(artifact);
}
