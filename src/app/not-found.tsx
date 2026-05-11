import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center section-py">
      <div className="text-center max-w-md">
        <p className="font-display text-display-xl text-primary mb-md">404</p>
        <h1 className="mb-sm">页面未找到</h1>
        <p className="text-body-md text-muted mb-xl">
          您访问的页面不存在或已被移除。
        </p>
        <div className="flex items-center justify-center gap-md">
          <Link href="/" className="btn-primary">返回首页</Link>
          <Link href="/blog" className="btn-secondary">浏览博客</Link>
        </div>
      </div>
    </div>
  );
}
