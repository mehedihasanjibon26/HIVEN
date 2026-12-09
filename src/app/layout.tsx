import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'Hiven — Raw Honey',description:'From the hive, straight to you.'};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="en"><head><link rel="preconnect" href="https://images.higgs.ai" crossOrigin="anonymous"/><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/></head><body>{children}</body></html>;}
