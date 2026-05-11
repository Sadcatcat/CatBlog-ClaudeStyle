/**
 * Warm Ink Blog — 数据库种子数据 (中文版)
 * 运行: npm run db:seed
 */

import { migrate, seedAdminUser, seedDefaultSettings } from './migrate';
import { getDb } from './db';

function seed() {
  console.log('[seed] 开始初始化数据...');
  migrate();
  seedAdminUser();
  seedDefaultSettings();

  const db = getDb();

  // 创建中文分类
  const categories = [
    { name: '技术', slug: 'tech', description: '关于软件、硬件和数字世界的思考' },
    { name: '生活', slug: 'life', description: '日常生活的记录和感悟' },
    { name: '随笔', slug: 'thoughts', description: '随性的思考和哲学漫谈' },
    { name: '读书', slug: 'books', description: '读书笔记和书评' },
  ];

  const insertCat = db.prepare('INSERT OR IGNORE INTO categories (name, slug, description) VALUES (?, ?, ?)');
  for (const cat of categories) {
    insertCat.run(cat.name, cat.slug, cat.description);
  }

  // 创建标签
  const tags = [
    'JavaScript', 'TypeScript', 'React', 'Next.js', '设计',
    '写作', '效率', 'AI', '开源', '前端',
  ];

  const insertTag = db.prepare('INSERT OR IGNORE INTO tags (name, slug) VALUES (?, ?)');
  for (const tag of tags) {
    insertTag.run(tag, tag.toLowerCase().replace(/\s+/g, '-'));
  }

  // 创建示例文章
  const samplePosts = [
    {
      title: '为什么温暖的设计比冷酷的效率更重要',
      slug: 'warm-design-matters',
      content: `## 设计的温度\n\n设计不只是关于东西长什么样 — 它关乎人*感受到*什么。在这个每个创业公司都默认使用蓝灰色调的时代，让界面变得温暖不仅仅是一个美学选择，它是一种态度。\n\n### 奶油色画布的革新\n\n大多数 AI 品牌使用纯白或冷灰色作为底色。但纯白读起来像诊所 — 冰冷、无菌，不像一个家。把底色换成一抹温暖的奶油色，整个界面就柔和下来了。它摸起来像纸，像一本你想拿起来读的书。\n\n### 珊瑚色的电压\n\n强调色的选择至关重要。蓝色代表企业，绿色代表金融，紫色代表创业公司。但珊瑚色呢？珊瑚色是温暖的、人文的、带一点文学气息的。它是一本被反复翻阅的精装书的颜色，不是一张冰冷的电子表格。\n\n> 设计是品牌无声的大使。\n\n### 字体的声音\n\n衬线标题搭配无衬线正文 — 这个组合代表的是编辑出版物，不是 SaaS 营销页面。衬线字体以 400 字重配合负字距出现，读起来深思熟虑、温文尔雅。无衬线正文则保持现代感和可读性。\n\n## 这对产品意味着什么\n\n当你构建界面时，你不只是在排列像素。你在创造一种氛围。每一个颜色选择、每一个字体决定、每一个间距值，都是你对用户感受投出的一票。选择温暖。`,
      excerpt: '当每个创业公司都默认使用蓝灰色调，让界面变得温暖就是一种态度。',
      category_slug: 'thoughts',
      status: 'published',
      is_featured: 1,
      tag_slugs: ['设计', '写作'],
    },
    {
      title: '用 Next.js 和 SQLite 搭建个人博客',
      slug: 'building-blog-nextjs-sqlite',
      content: `## 为什么选择 Next.js + SQLite？\n\n对于个人博客来说，你不需要一个 PostgreSQL 集群。你需要的是开箱即用、一条命令就能部署、永远不需要维护数据库的方案。\n\nSQLite 配合 better-sqlite3 给你带来：\n\n1. 零配置 — 不需要管理数据库服务器\n2. 单文件存储 — 整个数据库就是一个 .db 文件\n3. WAL 模式 — 写入时支持并发读取\n4. 极速 — 直接磁盘读取，没有网络开销\n\n## 架构设计\n\n\`\`\`typescript\nconst db = new Database('blog.db');\ndb.pragma('journal_mode = WAL');\n\nconst posts = db.prepare(\n  'SELECT * FROM posts WHERE status = ?'\n).all('published');\n\`\`\`\n\n### 为什么不用 ORM？\n\n对于一个人的项目，已知数据库结构的情况下，原始 SQL 比任何 ORM 抽象层都更清晰。你明确知道什么查询被执行，什么索引被使用，永远不会调试一个查询生成器。\n\n## Docker 部署\n\nDocker 让一切变得简单：\n\n\`\`\`yaml\n# docker compose up -d\nservices:\n  blog:\n    build: .\n    ports: ["3000:3000"]\n    volumes:\n      - blog_data:/app/data\n\`\`\`\n\n一条命令，你的博客就上线了。`,
      excerpt: '对于个人博客，SQLite 是最务实的选择 — 零配置、单文件、对 Docker 友好。',
      category_slug: 'tech',
      status: 'published',
      is_featured: 0,
      tag_slugs: ['javascript', 'nextjs', 'react'],
    },
    {
      title: '如何在互联网上写出好文章',
      slug: 'art-of-writing-online',
      content: `## 像说话一样写作\n\n最好的网络写作听起来像是在对话。不是学术腔，不是营销体，就是一个人在跟另一个人分享想法。\n\n### 短句的力量\n\n长句有它的位置，但短句更抓人。短句更容易读，更有节奏感，更有自信。\n\n### 开门见山\n\n别把论点埋在第三段。互联网奖励清晰。在第一段说清楚你的观点，然后解释为什么。\n\n### 善用排版\n\n- 用小标题创造节奏\n- 用列表让内容可扫读\n- 用引用块突出重点\n- 用代码块展示技术细节\n\n### 无情地编辑\n\n第一稿是为了把想法写下来。第二稿是为了删减。删掉不配留着的词，删掉重复观点的句子，删掉不推进论证的段落。\n\n> 我写得这么长，是因为我没有时间把它缩短。—— 帕斯卡\n\n## 找到你的声音\n\n你的声音不是你发明出来的，是你挖掘出来的。多写，多删。留下来的，就是你的声音。`,
      excerpt: '最好的网络写作听起来像对话。这里分享如何找到自己的声音，让读者愿意读完你的文章。',
      category_slug: 'thoughts',
      status: 'published',
      is_featured: 0,
      tag_slugs: ['写作', '效率'],
    },
  ];

  const existingPosts = (db.prepare('SELECT COUNT(*) as cnt FROM posts').get() as any).cnt;
  if (existingPosts > 0) {
    console.log('[seed] 文章已存在，跳过示例文章创建。');
    console.log('[seed] 完成。');
    return;
  }

  const insertPost = db.prepare(`
    INSERT INTO posts (title, slug, content, excerpt, category_id, status, is_featured, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `);

  const insertPostTag = db.prepare('INSERT OR IGNORE INTO post_tags (post_id, tag_id) VALUES (?, ?)');

  for (const post of samplePosts) {
    const cat = db.prepare('SELECT id FROM categories WHERE slug = ?').get(post.category_slug) as any;
    const result = insertPost.run(
      post.title, post.slug, post.content, post.excerpt,
      cat?.id || null, post.status, post.is_featured
    );

    const postId = result.lastInsertRowid as number;

    for (const tagSlug of post.tag_slugs) {
      const tag = db.prepare('SELECT id FROM tags WHERE slug = ?').get(tagSlug) as any;
      if (tag) {
        insertPostTag.run(postId, tag.id);
      }
    }
  }

  // 更新默认设置
  db.prepare("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))")
    .run('blog_title', 'Warm Ink');
  db.prepare("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))")
    .run('blog_description', '猫咪大师的个人博客 — 用代码构建世界，用文字记录思考。');
  db.prepare("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))")
    .run('about_content', '你好，我是猫咪大师。一个喜欢撸猫的程序员，用代码构建世界，用文字记录思考。这里是我的一方天地 — 写技术笔记，也聊生活感悟。欢迎常来坐坐。');
  db.prepare("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))")
    .run('footer_text', 'Warm Ink by 猫咪大师. 用心写作，温暖设计。');

  console.log('[seed] 示例文章创建完成。');
  console.log('[seed] 完成。');
}

seed();
process.exit(0);
