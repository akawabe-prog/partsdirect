import type { Metadata } from "next";
import Link from "next/link";
import FeatureIssue from "@/components/FeatureIssue";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import { FEATURES } from "@/lib/features";
import { getPrefs } from "@/lib/prefs";
import { breadcrumbLd, pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "特集",
  description: "冬じたく、ツーリング、通勤・通学。バイクのある毎日を、読みものと道具で特集します。",
  path: "/f",
});

export default async function FeatureIndexPage() {
  const prefs = await getPrefs("browse");
  return (
    <div className={`page ${prefs.mode}`}>
      <JsonLd data={breadcrumbLd([{ name: "特集" }])} />
      <Header prefs={prefs} />
      <main className="container main">
        <p className="crumb">
          <Link href="/">トップ</Link>　›　特集
        </p>
        <FeatureIssue features={FEATURES} heading="h1" more={false} />
      </main>
      <Footer />
    </div>
  );
}
