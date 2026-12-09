import HeroScene from "@/components/HeroScene";
import Legacy from "@/components/Legacy";
import ScrollStory from "@/components/ScrollStory";

export default function Home() {
  return (
    <>
      <HeroScene />
      <ScrollStory />
      <Legacy file="timeline" id="timeline" />
      <Legacy file="education" id="education" />
    </>
  );
}
