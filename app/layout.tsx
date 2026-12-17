import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'BEARDY MEUBLE — Mobilier & décoration', description: 'Découvrez la collection BEARDY MEUBLE. Mobilier soigneusement sélectionné, livraison partout en Algérie.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="fr"><body>{children}</body></html>; }
