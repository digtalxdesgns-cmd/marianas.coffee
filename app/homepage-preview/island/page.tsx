import type { Metadata } from "next";
import HomePage from "../../HomePage";

export const metadata: Metadata = {
  title: "Island homepage preview | Marianas Coffee",
  robots: { index: false, follow: false },
};

export default function IslandHomepagePreview() {
  return <HomePage heroVariant="island" />;
}
