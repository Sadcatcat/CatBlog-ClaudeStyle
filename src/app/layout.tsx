import type { Metadata } from 'next';
import './tailwind-out.css';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { getSettings } from '@/lib/settings';

export async function generateMetadata(): Promise<Metadata> {
  const s = getSettings();
  return {
    title: {
      default: s.blog_title || 'Warm Ink',
      template: `%s — ${s.blog_title || 'Warm Ink'}`,
    },
    description: s.blog_description || 'A personal blog with warm editorial design',
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const s = getSettings();
  return (
    <html lang="zh-CN">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-canvas">
        <Nav blogTitle={s.blog_title} />
        <main className="flex-1">{children}</main>
        <Footer
          blogTitle={s.blog_title}
          footerText={s.footer_text}
          socialGithub={s.social_github}
          socialTwitter={s.social_twitter}
        />
      </body>
    </html>
  );
}
