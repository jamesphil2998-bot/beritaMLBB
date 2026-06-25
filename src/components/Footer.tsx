import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-panel-dark border-t border-metallic/60 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center md:text-left">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div>
            <h3 className="text-lg font-black tracking-wider text-white uppercase">
              <span className="text-neon-cyan">BERITA</span>
              <span className="text-mythic-gold ml-1">MLBB</span>
            </h3>
            <p className="text-xs text-silver/60 mt-1 max-w-md">
              Your comprehensive hub for Mobile Legends: Bang Bang news, esports match stats, patch summaries, and rank guides.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-6 text-sm text-silver font-semibold">
            <Link href="/" className="hover:text-neon-cyan transition-colors">Home</Link>
            <Link href="/matches" className="hover:text-neon-cyan transition-colors">Match Center</Link>
            <Link href="/news" className="hover:text-neon-cyan transition-colors">News Feed</Link>
            <Link href="/admin" className="hover:text-mythic-gold transition-colors">Publisher Portal</Link>
          </div>
        </div>

        <hr className="border-metallic/40 my-6" />

        <div className="flex flex-col md:flex-row justify-between items-center text-[11px] text-silver/40 space-y-2 md:space-y-0">
          <p>© {new Date().getFullYear()} BeritaMLBB. All rights reserved.</p>
          <p className="italic text-center md:text-right">
            Disclaimer: This is a fan-made website. Mobile Legends: Bang Bang is a trademark of Shanghai Moonton Technology Co., Ltd.
          </p>
        </div>
      </div>
    </footer>
  );
}
