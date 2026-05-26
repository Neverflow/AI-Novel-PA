export const JOB_STAGES = [
  "idea_parsing",
  "market_positioning",
  "core_setting",
  "character_design",
  "book_outline",
  "golden_three_chapters",
  "quality_packaging",
] as const;

export type JobStage = (typeof JOB_STAGES)[number];

export const JOB_STAGE_LABELS: Record<JobStage, string> = {
  idea_parsing: "创意解析",
  market_positioning: "题材和市场定位",
  core_setting: "核心设定设计",
  character_design: "人物设计",
  book_outline: "全书大纲",
  golden_three_chapters: "黄金三章",
  quality_packaging: "质检和打包",
};
