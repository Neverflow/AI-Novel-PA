import type { OpeningPackage } from "@/lib/opening-package/schema";

export function OpeningPackageView({ artifact }: { artifact: OpeningPackage }) {
  return (
    <article style={{ display: "grid", gap: 18 }}>
      <section className="panel">
        <h2>书名候选</h2>
        <ul>
          {artifact.titles.map((title) => (
            <li key={title}>{title}</li>
          ))}
        </ul>
        <p>
          <strong>一句话卖点：</strong>
          {artifact.logline}
        </p>
        <p>{artifact.synopsis}</p>
      </section>
      <section className="panel">
        <h2>市场定位</h2>
        <p>{artifact.market_positioning.genre}</p>
        <p>{artifact.market_positioning.target_readers}</p>
        <p>{artifact.market_positioning.platform_fit}</p>
      </section>
      <section className="panel">
        <h2>黄金三章</h2>
        {artifact.sample_chapters.map((chapter) => (
          <div key={chapter.chapter}>
            <h3>{chapter.title}</h3>
            <p>{chapter.content}</p>
          </div>
        ))}
      </section>
    </article>
  );
}
