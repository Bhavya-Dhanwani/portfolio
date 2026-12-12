import { getContent } from '@/features/home/store';
import About from '@/features/home/ui/jsx/About';
import Experience from '@/features/home/ui/jsx/Experience';
import Footer from '@/features/home/ui/jsx/Footer';
import HeroFluid from '@/features/home/ui/jsx/HeroFluid';
import Loader from '@/features/home/ui/jsx/Loader';
import Skills from '@/features/home/ui/jsx/Skills';
import SmoothScroll from '@/features/home/ui/jsx/SmoothScroll';
import Socials from '@/features/home/ui/jsx/Socials';
import Work from '@/features/home/ui/jsx/Work';

export default async function Home() {
  const { projects, reels, socials } = await getContent();
  return (
    <main>
      <SmoothScroll />
      <Loader />
      <HeroFluid />
      <Work projects={projects} />
      <Skills />
      <About />
      <Experience reels={reels} />
      <Socials socials={socials} />
      <Footer />
    </main>
  );
}
