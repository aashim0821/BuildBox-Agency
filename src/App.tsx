import { useState } from 'react';
import Header from './components/Header';
import SmoothScroller from './components/SmoothScroller';
import Scene from './components/canvas/Scene';
import CustomCursor from './components/CustomCursor';
import Preloader from './components/Preloader';
import ContactModal from './components/ui/ContactModal';

import HookScene from './components/scenes/HookScene';
import ContextScene from './components/scenes/ContextScene';
import JourneyScene from './components/scenes/JourneyScene';
import ClimaxScene from './components/scenes/ClimaxScene';
import PortfolioScene from './components/scenes/PortfolioScene';
import AboutUsScene from './components/scenes/AboutUsScene';
import ResolutionScene from './components/scenes/ResolutionScene';

function App() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <Header onContactClick={() => setModalOpen(true)} />
      <Preloader />
      <CustomCursor />
      
      {/* Global Contact Modal */}
      <ContactModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />

      {/* 3D WebGL Layer remains fixed in background */}
      <Scene />
      
      {/* Scrollable HTML Layer orchestrates the story */}
      <SmoothScroller>
        <main className="text-foreground relative z-10 w-full">
          <HookScene />
          <ContextScene />
          <JourneyScene />
          <ClimaxScene />
          <PortfolioScene />
          <AboutUsScene />
          <ResolutionScene onContactClick={() => setModalOpen(true)} />
        </main>
      </SmoothScroller>
    </>
  );
}

export default App;
