import { createFileRoute, notFound } from '@tanstack/react-router';
import { PublicShell, PublicStoryList } from '@/components/whisly/PublicStories';
import { getWebProfile } from '@/lib/public-stories.functions';
import { INDEX_PUBLIC, SITE_URL } from '@/lib/seo';
import { useI18n } from '@/lib/i18n';
import { presetAvatarUrl } from '@/lib/avatar';

export const Route = createFileRoute('/members/$handle')({
  loader: ({params}) => {
    if (!/^[a-z0-9_.]{3,30}$/.test(params.handle)) throw notFound();
    return getWebProfile({data:params.handle});
  },
  head: ({loaderData}) => {
    if (!loaderData) return {meta:[{title:'Profile unavailable — Whisly'},{name:'robots',content:'noindex'}]};
    const {handle,about}=loaderData.member;
    const title=`@${handle} — Whisly`;
    const description=about.slice(0,160) || `Explore @${handle}’s public profile on Whisly, a community for true voice stories.`;
    const url=`${SITE_URL}/members/${handle}`;
    return {meta:[{title},{name:'description',content:description},{name:'robots',content:INDEX_PUBLIC},{property:'og:title',content:title},{property:'og:type',content:'profile'},{property:'og:description',content:description},{property:'og:url',content:url},{name:'twitter:card',content:'summary'}],links:[{rel:'canonical',href:url}]};
  },
  component: Member,
  errorComponent: Missing,
  notFoundComponent: Missing,
});

function Missing(){
  const {t}=useI18n();
  return <PublicShell><p className="py-10 text-center">{t('webMissing')}</p></PublicShell>;
}
function Member(){
  const {member,stories}=Route.useLoaderData();
  const {t}=useI18n();
  const image=member.image?.startsWith('preset:') ? presetAvatarUrl(member.image) : member.image;
  return <PublicShell>
    <section className="my-6 rounded-3xl bg-card p-6 text-center shadow-soft">
      {image && <img src={image} alt="" width={96} height={96} className="mx-auto mb-3 size-24 rounded-full object-cover" />}
      <h1 dir="ltr" className="break-all text-2xl font-bold">@{member.handle}</h1>
      {member.about && <p dir="auto" className="mt-3 wrap-anywhere text-muted-foreground">{member.about}</p>}
    </section>
    <h2 className="mb-3 text-xl font-semibold">{t('psTitle')}</h2>
    <PublicStoryList stories={stories}/>
  </PublicShell>;
}
