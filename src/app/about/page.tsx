/**
 * 关于页面 — Warm Ink 背后的作者
 */

import Link from 'next/link';
import { getSettings } from '@/lib/settings';

export const metadata = {
  title: '关于',
  description: '关于 Warm Ink — 文字背后的猫咪大师',
};

export default function AboutPage() {
  const s = getSettings();
  const aboutContent = s.about_content || `一个喜欢撸猫的程序员，用代码构建世界，用文字记录思考。这里是我的一方天地 — 写技术笔记，也聊生活感悟。`;

  return (
    <div className="band-canvas">
      {/* Hero */}
      <section className="section-py">
        <div className="container-content max-w-3xl">
          <h1 className="animate-fade-in">关于</h1>
          <p className="mt-lg text-title-md text-muted animate-stagger-1 opacity-0 max-w-lg" style={{ animationFillMode: 'forwards' }}>
            缘于思考，笔于热爱 — 一个记录技术、生活与感悟的个人空间。
          </p>
        </div>
      </section>

      {/* 关于作者 */}
      <section className="pb-lg">
        <div className="container-content max-w-3xl">
          <h2 className="mb-lg">作者</h2>
          <div className="card-feature">
            <div className="flex items-start gap-xl flex-wrap">
              {/* Avatar placeholder */}
              <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <span className="font-display text-display-md text-primary">猫</span>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-title-lg text-ink">猫咪大师</h3>
                <p className="mt-sm text-body-md text-ink-body leading-relaxed whitespace-pre-wrap">
                  {aboutContent}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 联系方式 */}
      <section className="pb-lg">
        <div className="container-content max-w-3xl">
          <h2 className="mb-lg">联系方式</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
            <a
              href="mailto:1368532531@qq.com"
              className="card-feature no-underline group hover:shadow-sm transition-shadow text-center"
            >
              <span className="text-3xl block mb-sm">✉</span>
              <h3 className="text-title-sm text-ink group-hover:text-primary transition-colors">邮箱</h3>
              <p className="mt-xs text-body-sm text-muted">1368532531@qq.com</p>
            </a>

            <a
              href="https://github.com/Sadcatcat"
              target="_blank"
              rel="noopener noreferrer"
              className="card-feature no-underline group hover:shadow-sm transition-shadow text-center"
            >
              <span className="text-3xl block mb-sm">⌥</span>
              <h3 className="text-title-sm text-ink group-hover:text-primary transition-colors">GitHub</h3>
              <p className="mt-xs text-body-sm text-muted">Sadcatcat</p>
              <p className="text-xs text-muted-soft">is_love_your_cat</p>
            </a>

            <div className="card-feature text-center">
              <span className="text-3xl block mb-sm">◆</span>
              <h3 className="text-title-sm text-ink">博客</h3>
              <p className="mt-xs text-body-sm text-muted">Warm Ink</p>
              <p className="text-xs text-muted-soft">用温暖的文字记录世界</p>
            </div>
          </div>
        </div>
      </section>

      {/* 博客统计 */}
      <section className="pb-section">
        <div className="container-content max-w-3xl">
          <div className="card-coral text-center">
            <h2 className="text-on-primary">开始阅读</h2>
            <p className="mt-md text-on-primary/90 text-body-md">
              每一篇文章都是一次对话。欢迎常来。
            </p>
            <div className="mt-xl">
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 bg-on-primary text-primary font-medium rounded-md h-10 px-5 text-sm hover:bg-canvas transition-colors"
              >
                浏览全部文章
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
