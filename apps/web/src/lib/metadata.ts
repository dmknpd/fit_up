import type { Metadata } from 'next';
import type { PageMetadata } from '@/lib/page-metadata';

export function pageMetadata(page: PageMetadata): Metadata {
  return {
    title: page.title,
    description: page.description,
  };
}
