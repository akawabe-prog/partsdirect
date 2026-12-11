import Link from "next/link";
import FeatureCard from "./FeatureCard";
import Placeholder from "./Placeholder";
import ProductImage from "./ProductImage";
import { ISSUE, resolveTool, type Feature } from "@/lib/features";
import { itemImage } from "@/lib/images";

/**
 * 特集の一覧を、雑誌の目次のように見せる。
 * 先頭の1本を大きく、残りを横に並べる。トップと特集の一覧ページで使う。
 */
export default function FeatureIssue({ features, heading = "h2", more = true }: { features: Feature[]; heading?: "h1" | "h2"; more?: boolean }) {
  const [lead, ...rest] = features;
  if (!lead) return null;
  const Heading = heading;
  const Title = heading === "h1" ? "h2" : "h3";
  const tools = lead.tools.map(resolveTool).filter((tool) => tool !== null);

  return (
    <section className="ed">
      <div className="ed-masthead">
        <p className="ed-label" aria-hidden="true">
          Feature
        </p>
        <Heading className="ed-heading">特集</Heading>
        <p className="ed-issue">{ISSUE}</p>
        {more && (
          <Link href="/f" className="more">
            特集の一覧
          </Link>
        )}
      </div>

      <article className="ed-lead">
        <Link href={`/f/${lead.slug}`} className="ed-lead-photo" aria-hidden="true" tabIndex={-1}>
          <Placeholder label={lead.cover} ratio="16 / 10" video />
        </Link>
        <div className="ed-lead-text">
          <p className="ed-no" aria-hidden="true">
            {lead.no}
          </p>
          <p className="ed-kicker">{lead.kicker}</p>
          <Title className="ed-title">
            <Link href={`/f/${lead.slug}`}>{lead.title}</Link>
          </Title>
          <p className="ed-deck">{lead.deck}</p>
          <div className="ed-tools">
            {tools.map((tool) => (
              <ProductImage key={tool.id} src={itemImage(tool.id)} alt={`${tool.maker} ${tool.name}`} />
            ))}
            <p className="note">この特集の道具 {tools.length}点</p>
          </div>
          <Link href={`/f/${lead.slug}`} className="ed-read">
            特集を読む
          </Link>
        </div>
      </article>

      {rest.length > 0 && (
        <div className="ed-subs">
          {rest.map((feature) => (
            <FeatureCard key={feature.slug} feature={feature} heading={Title} read />
          ))}
        </div>
      )}
    </section>
  );
}
