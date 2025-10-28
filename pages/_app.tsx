import type { AppProps } from 'next/app';
import '../styles/globals.css';

// Conventional Next.js wrapper: render the current page component
export default function MyApp({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
