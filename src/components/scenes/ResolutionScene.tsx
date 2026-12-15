import MagneticButton from '../ui/MagneticButton';

export default function ResolutionScene({ onContactClick }: { onContactClick: () => void }) {
  return (
    <section className="h-screen w-full relative flex flex-col items-center justify-center pointer-events-auto">
      <div className="z-10 text-center px-6">
        <h2 className="text-4xl md:text-7xl font-display font-bold text-white mb-12">
          Ready to build your world?
        </h2>

        <MagneticButton
          magneticStrength={0.5}
          onClick={onContactClick}
          className="bg-white text-black px-12 py-6 rounded-full font-mono text-lg uppercase tracking-widest hover:bg-white/90 transition-colors"
        >
          Start a Project
        </MagneticButton>
      </div>
    </section>
  );
}
