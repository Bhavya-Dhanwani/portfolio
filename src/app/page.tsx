import About from '@/features/home/ui/jsx/About';
import Footer from '@/features/home/ui/jsx/Footer';
import HeroFluid from '@/features/home/ui/jsx/HeroFluid';
import Loader from '@/features/home/ui/jsx/Loader';
import Skills from '@/features/home/ui/jsx/Skills';
import SmoothScroll from '@/features/home/ui/jsx/SmoothScroll';
import Socials from '@/features/home/ui/jsx/Socials';
import Work from '@/features/home/ui/jsx/Work';

export default function Home() {
  return (
    <main>
      <SmoothScroll />
      <Loader />
      <HeroFluid />
      <Work />
      <Skills />
      <About />
      <Socials />
      <Footer />
    </main>
  );
}
