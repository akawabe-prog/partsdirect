import Link from "next/link";
import FeatureCard from "./FeatureCard";
import type { Feature } from "@/lib/features";

/** 売り場や商品のページに置く「関連する特集」。関係する特集がなければ何も出さない。 */
export default function RelatedFeatures({ features, title = "関連する特集" }: { features: Feature[]; title?: string }) {
  if (features.length === 0) return null;
  return (
    <section className="ed">
      <div className="ed-masthead">
        <p className="ed-label" aria-hidden="true">
          Feature
        </p>
        <h2 className="ed-heading">{title}</h2>
        <Link href="/f" className="more">
          特集の一覧
        </Link>
      </div>
      <div className="ed-subs first">
        {features.map((feature) => (
          <FeatureCard key={feature.slug} feature={feature} read />
        ))}
      </div>
    </section>
  );
}
