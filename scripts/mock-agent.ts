import { stdin, stdout } from "node:process";

async function readStdin() {
  const chunks: Buffer[] = [];
  for await (const chunk of stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

function emit(event: unknown) {
  stdout.write(`${JSON.stringify(event)}\n`);
}

const rawInput = await readStdin();
const input = JSON.parse(rawInput) as {
  job_id: string;
  stages: string[];
  selected_model: string;
};

const openingPackageFixture = {
  titles: ["旧城天命", "我在旧城收神谕", "天命档案"],
  logline: "一个被退学的少年在废弃旧城收到神明来信，被迫用凡人的方式修补崩坏天命。",
  synopsis:
    "林照被学院退学后回到旧城，意外发现父亲留下的天命档案。每一封来信都指向一场即将发生的灾祸，也把他推向被神明遗弃的真相。",
  market_positioning: {
    genre: "都市异能",
    target_readers: "喜欢升级、悬疑和群像势力博弈的中文网文读者",
    platform_fit: "番茄、七猫、起点轻悬疑频道",
    selling_points: ["神明来信", "旧城秘档", "低位逆袭", "多势力博弈"],
  },
  world_bible: {
    premise: "现代城市表层正常运转，旧城区地下保存着被废弃的天命系统。",
    rules: ["天命只能提示灾祸，不能直接改变现实", "凡人改命会积累命债", "命债过高会被旧神标记"],
    factions: ["旧城档案馆", "新都监察局", "失格神明", "民间改命师"],
  },
  characters: [
    {
      name: "林照",
      role: "男主",
      desire: "查清父亲失踪真相",
      flaw: "习惯独自承担风险",
      arc: "从被动接信者成长为主动改命者",
    },
    {
      name: "许晚",
      role: "女主",
      desire: "证明旧城灾祸不是迷信",
      flaw: "过度相信证据，忽视人心",
      arc: "从旁观记录者成为共同承担命债的人",
    },
  ],
  plot_outline: {
    act_one: "林照回旧城，收到第一封神明来信，救下即将死亡的许晚。",
    act_two: "二人追查来信来源，发现父亲曾参与关闭天命系统。",
    act_three: "旧神复苏，林照必须决定是否重启天命，承担全城命债。",
  },
  chapter_outlines: [
    {
      chapter: 1,
      title: "旧城来信",
      hook: "退学当天，林照收到一封写着明日死亡名单的信。",
      beats: ["退学回城", "收到来信", "验证第一条死亡预告", "救下许晚"],
    },
    {
      chapter: 2,
      title: "死亡名单",
      hook: "名单上的第二个人，是林照已经失踪三年的父亲。",
      beats: ["许晚质疑", "追查信纸来源", "进入档案馆", "发现父亲姓名"],
    },
    {
      chapter: 3,
      title: "命债",
      hook: "林照第一次改命成功，却在手腕上看见倒计时。",
      beats: ["阻止事故", "命债显形", "监察局登场", "旧神低语"],
    },
  ],
  sample_chapters: [
    {
      chapter: 1,
      title: "第一章 旧城来信",
      content: "林照被退学的那天，旧城下了整整一夜的雨。信封躺在门缝里，像一片从坟里递出来的白纸。",
    },
    {
      chapter: 2,
      title: "第二章 死亡名单",
      content: "许晚把那张名单拍在桌上，声音压得很低：如果这是恶作剧，那写信的人怎么知道车祸会提前三分钟发生？",
    },
    {
      chapter: 3,
      title: "第三章 命债",
      content: "倒计时出现在林照手腕内侧，黑色数字一跳一跳，像有什么东西正在替他计算还能活多久。",
    },
  ],
  continuity_notes: ["林照父亲失踪与天命系统关闭有关", "命债只能转移不能消失"],
  next_steps: ["扩写前十章细纲", "设计第一个小高潮", "补充监察局反派人物卡"],
  quality_report: {
    strengths: ["开篇钩子清晰", "设定有连续悬念", "主线目标明确"],
    risks: ["天命规则需要持续保持一致", "命债成本不能随意降低"],
    revision_suggestions: ["增强第一章末尾反转", "让许晚更早展现主动能力"],
  },
};

for (const stage of input.stages) {
  emit({
    type: "stage_started",
    job_id: input.job_id,
    stage,
    message: `开始：${stage}`,
  });
  emit({
    type: "stage_completed",
    job_id: input.job_id,
    stage,
    message: `完成：${stage}`,
    summary: `Mock Agent 已完成 ${stage}`,
  });
}

emit({
  type: "usage_reported",
  job_id: input.job_id,
  model: input.selected_model,
  input_tokens: 1200,
  output_tokens: 2400,
});

emit({
  type: "final_artifact",
  job_id: input.job_id,
  artifact: openingPackageFixture,
});
