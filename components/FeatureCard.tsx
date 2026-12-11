import Link from "next/link";
import Placeholder from "./Placeholder";
import type { Feature } from "@/lib/features";

/** 特集1本ぶんの小さな紹介（縦長の写真と、番号・見出し・リード）。 */
export default function FeatureCard({ feature, heading = "h3", read = false }: { feature: Feature; heading?: "h2" | "h3"; read?: boolean }) {
  const Title = heading;
  const href = `/f/${feature.slug}`;
  return (
    <article className="ed-sub">
      <Link href={href} aria-hidden="true" tabIndex={-1}>
        <Placeholder label={feature.cover} ratio="4 / 5" />
      </Link>
      <div className="ed-sub-text">
        <p className="ed-no" aria-hidden="true">
          {feature.no}
        </p>
        <p className="ed-kicker">{feature.kicker}</p>
        <Title className="ed-title">
          <Link href={href}>{feature.title}</Link>
        </Title>
        <p className="ed-deck">{feature.deck}</p>
        {read && (
          <Link href={href} className="ed-read">
            特集を読む
          </Link>
        )}
      </div>
    </article>
  );
}
