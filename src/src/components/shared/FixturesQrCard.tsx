import { Download, QrCode } from 'lucide-react';

export default function FixturesQrCard() {
  return <section className="panel mb-8 flex flex-wrap items-center gap-5" aria-label="Fixtures QR code">
    <img src="/assets/images/qr/best5-fixtures-qr.png" alt="QR code: open BEST5 fixtures" width={144} height={144} loading="lazy" className="h-36 w-36 shrink-0 rounded-xl bg-white"/>
    <div className="min-w-0 flex-1"><h2 className="display flex items-center gap-2 text-2xl font-bold"><QrCode size={22} aria-hidden="true"/>Scan for fixtures</h2>
      <p className="mt-2 text-sm leading-7 text-white/70">Print this QR code so everyone can open the latest fixtures on their phone. The same code keeps working when fixtures and results change.</p>
      <div className="mt-4 flex flex-wrap gap-3"><a className="btn-primary" href="/assets/documents/best5-fixtures-qr.pdf" target="_blank" rel="noopener noreferrer">Open printable A4 poster</a><a className="btn-secondary" href="/assets/documents/best5-fixtures-qr.pdf" download="BEST5 Fixtures QR Poster.pdf"><Download size={16} aria-hidden="true"/>Download PDF</a><a className="btn-secondary" href="/assets/images/qr/best5-fixtures-qr.png" download="BEST5 Fixtures QR.png">Download QR image</a></div>
    </div>
  </section>;
}
