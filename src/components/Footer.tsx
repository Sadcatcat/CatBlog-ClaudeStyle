/**
 * 页脚 — DESIGN.md `footer` 组件
 * 深色海军蓝表面, on-dark-soft 文字, 64px 内边距, 4 列布局
 */

import Link from 'next/link';

export function Footer({
  blogTitle,
  footerText,
  socialGithub,
  socialTwitter,
}: {
  blogTitle?: string;
  footerText?: string;
  socialGithub?: string;
  socialTwitter?: string;
}) {
  const title = blogTitle || 'Warm Ink';
  const copy = footerText || `Warm Ink by 猫咪大师. 用心写作，温暖设计。`;
  return (
    <footer className="bg-surface-dark text-on-dark-soft py-16">
      <div className="container-content">
        {/* 星标 + 品牌 */}
        <div className="flex items-center gap-2 mb-xxl">
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="10" r="3" fill="#faf9f5" />
            <line x1="10" y1="2" x2="10" y2="7" stroke="#faf9f5" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="10" y1="13" x2="10" y2="18" stroke="#faf9f5" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="2" y1="10" x2="7" y2="10" stroke="#faf9f5" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="13" y1="10" x2="18" y2="10" stroke="#faf9f5" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span className="font-display text-title-md text-on-dark">{title}</span>
        </div>

        {/* 4 列网格 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-xl">
          <div>
            <h4 className="text-on-dark text-sm font-medium mb-md">导航</h4>
            <ul className="space-y-sm">
              <li><Link href="/" className="text-sm text-on-dark-soft hover:text-on-dark no-underline transition-colors">首页</Link></li>
              <li><Link href="/blog" className="text-sm text-on-dark-soft hover:text-on-dark no-underline transition-colors">博客</Link></li>
              <li><Link href="/about" className="text-sm text-on-dark-soft hover:text-on-dark no-underline transition-colors">关于</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-on-dark text-sm font-medium mb-md">分类</h4>
            <ul className="space-y-sm">
              <li><Link href="/blog?category=tech" className="text-sm text-on-dark-soft hover:text-on-dark no-underline transition-colors">技术</Link></li>
              <li><Link href="/blog?category=life" className="text-sm text-on-dark-soft hover:text-on-dark no-underline transition-colors">生活</Link></li>
              <li><Link href="/blog?category=thoughts" className="text-sm text-on-dark-soft hover:text-on-dark no-underline transition-colors">随笔</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-on-dark text-sm font-medium mb-md">联系</h4>
            <ul className="space-y-sm">
              <li><a href={socialGithub || 'https://github.com/Sadcatcat'} target="_blank" rel="noopener noreferrer" className="text-sm text-on-dark-soft hover:text-on-dark no-underline transition-colors">GitHub</a></li>
              {socialTwitter && (
                <li><a href={socialTwitter} target="_blank" rel="noopener noreferrer" className="text-sm text-on-dark-soft hover:text-on-dark no-underline transition-colors">Twitter</a></li>
              )}
              <li><a href="mailto:1368532531@qq.com" className="text-sm text-on-dark-soft hover:text-on-dark no-underline transition-colors">邮箱</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-on-dark text-sm font-medium mb-md">关于作者</h4>
            <p className="text-sm text-on-dark-soft leading-relaxed">
              猫咪大师的个人博客。用代码构建世界，用文字记录思考。
            </p>
          </div>
        </div>

        <div className="mt-xxl pt-lg border-t border-surface-dark-elevated">
          <p className="text-xs text-on-dark-soft">
            &copy; {new Date().getFullYear()} {copy}
          </p>
        </div>
      </div>
    </footer>
  );
}
