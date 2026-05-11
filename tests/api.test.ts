/**
 * API validation tests
 * Tests Zod schemas and validation logic
 */

import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import slugify from 'slugify';

// Replicate schemas from the API routes for testing
const postSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().default(''),
  excerpt: z.string().max(500).optional(),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  is_featured: z.boolean().default(false),
  seo_title: z.string().max(70).optional(),
  seo_description: z.string().max(160).optional(),
});

const commentSchema = z.object({
  post_slug: z.string().min(1),
  author_name: z.string().min(1).max(100),
  author_email: z.string().email().optional().or(z.literal('')),
  content: z.string().min(1).max(5000),
});

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

describe('Post Schema Validation', () => {
  it('should accept valid post data', () => {
    const result = postSchema.safeParse({
      title: 'My Blog Post',
      content: '# Hello World',
      status: 'published',
    });
    expect(result.success).toBe(true);
  });

  it('should reject empty title', () => {
    const result = postSchema.safeParse({ title: '' });
    expect(result.success).toBe(false);
  });

  it('should reject title over 200 chars', () => {
    const result = postSchema.safeParse({ title: 'a'.repeat(201) });
    expect(result.success).toBe(false);
  });

  it('should default to draft status', () => {
    const result = postSchema.safeParse({ title: 'Post' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe('draft');
    }
  });

  it('should reject invalid status', () => {
    const result = postSchema.safeParse({ title: 'Post', status: 'deleted' });
    expect(result.success).toBe(false);
  });

  it('should reject excerpt over 500 chars', () => {
    const result = postSchema.safeParse({ title: 'Post', excerpt: 'a'.repeat(501) });
    expect(result.success).toBe(false);
  });

  it('should reject SEO title over 70 chars', () => {
    const result = postSchema.safeParse({ title: 'Post', seo_title: 'a'.repeat(71) });
    expect(result.success).toBe(false);
  });

  it('should accept all valid statuses', () => {
    for (const status of ['draft', 'published', 'archived']) {
      const result = postSchema.safeParse({ title: 'Post', status });
      expect(result.success).toBe(true);
    }
  });
});

describe('Comment Schema Validation', () => {
  it('should accept valid comment', () => {
    const result = commentSchema.safeParse({
      post_slug: 'my-post',
      author_name: 'Alice',
      content: 'Great post!',
    });
    expect(result.success).toBe(true);
  });

  it('should reject empty author name', () => {
    const result = commentSchema.safeParse({
      post_slug: 'my-post',
      author_name: '',
      content: 'Hello',
    });
    expect(result.success).toBe(false);
  });

  it('should reject content over 5000 chars', () => {
    const result = commentSchema.safeParse({
      post_slug: 'my-post',
      author_name: 'Alice',
      content: 'x'.repeat(5001),
    });
    expect(result.success).toBe(false);
  });

  it('should accept valid email', () => {
    const result = commentSchema.safeParse({
      post_slug: 'my-post',
      author_name: 'Alice',
      content: 'Hello',
      author_email: 'alice@example.com',
    });
    expect(result.success).toBe(true);
  });

  it('should accept empty email', () => {
    const result = commentSchema.safeParse({
      post_slug: 'my-post',
      author_name: 'Alice',
      content: 'Hello',
      author_email: '',
    });
    expect(result.success).toBe(true);
  });

  it('should reject invalid email', () => {
    const result = commentSchema.safeParse({
      post_slug: 'my-post',
      author_name: 'Alice',
      content: 'Hello',
      author_email: 'not-an-email',
    });
    expect(result.success).toBe(false);
  });
});

describe('Login Schema Validation', () => {
  it('should accept valid login', () => {
    const result = loginSchema.safeParse({ username: 'admin', password: 'secret' });
    expect(result.success).toBe(true);
  });

  it('should reject empty username', () => {
    const result = loginSchema.safeParse({ username: '', password: 'secret' });
    expect(result.success).toBe(false);
  });

  it('should reject empty password', () => {
    const result = loginSchema.safeParse({ username: 'admin', password: '' });
    expect(result.success).toBe(false);
  });
});

describe('Slug Generation', () => {
  it('should generate valid slugs', () => {
    expect(slugify('Hello World', { lower: true, strict: true })).toBe('hello-world');
    expect(slugify('My Blog Post!', { lower: true, strict: true })).toBe('my-blog-post');
    expect(slugify('Café & Restaurant', { lower: true, strict: true })).toBe('cafe--restaurant');
    expect(slugify('   Trim Me   ', { lower: true, strict: true })).toBe('trim-me');
  });

  it('should handle Chinese characters', () => {
    const slug = slugify('你好世界', { lower: true, strict: true });
    expect(slug.length).toBeGreaterThan(0);
  });
});
