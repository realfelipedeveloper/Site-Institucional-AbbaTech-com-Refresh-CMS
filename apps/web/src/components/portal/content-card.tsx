import Link from 'next/link';
import { portalPath } from '@/lib/platform-paths';
import { getPublicAssetUrl } from '@/lib/public-api';
import { PublicContentCard } from '@/lib/public-types';

type ContentCardProps = {
  content: PublicContentCard;
  projectCode: string;
};

export function ContentCard({ content, projectCode }: ContentCardProps) {
  return (
    <article className="overflow-hidden rounded-[2rem] border border-[#d9cbb6] bg-white shadow-sm">
      {content.featuredMedia ? (
        <img
          alt={content.featuredMedia.altText ?? content.featuredMedia.originalName}
          className="h-52 w-full object-cover"
          src={getPublicAssetUrl(content.featuredMedia.storagePath)}
        />
      ) : (
        <div className="h-52 bg-[linear-gradient(135deg,_#143c3b_0%,_#2a7d72_100%)]" />
      )}

      <div className="p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-teal">
          {content.contentType.name}
        </p>
        <h3 className="mt-3 text-2xl font-black text-brand-ink">{content.title}</h3>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          {content.summary ?? content.excerpt ?? 'Conteudo institucional publicado.'}
        </p>
        <Link
          className="mt-5 inline-flex rounded-2xl border border-[#d9cbb6] px-4 py-2 text-sm font-semibold text-brand-ink hover:border-brand-teal"
          href={portalPath(`/${projectCode}/content/${content.slug}`)}
        >
          Ler conteudo
        </Link>
      </div>
    </article>
  );
}
