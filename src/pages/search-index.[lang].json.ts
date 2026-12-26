import type { APIRoute } from 'astro';
import { langPaths, type Locale } from '../i18n';
import { searchDocuments } from '../search/documents';

export const getStaticPaths = langPaths;

export const GET: APIRoute = ({ params }) =>
  new Response(JSON.stringify(searchDocuments(params.lang as Locale)), {
    headers: { 'Content-Type': 'application/json' },
  });
