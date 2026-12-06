import type { Metadata } from 'next';
import { MarketingPage } from '@/components/layout/marketing-page';
import { PageHero } from '@/components/layout/page-hero';
import { TeamMarquee } from '@/components/team/team-marquee';
import { supabase } from '@/lib/supabase';
import type { TeamMember } from '@/types';

export const metadata: Metadata = {
  title: 'Our Team | Rub Shoots Photography',
  description: 'Meet the photographers, videographers, editors, and studio team behind Rub Shoots Photography.',
};

export const dynamic = 'force-dynamic';

async function getTeamMembers() {
  const { data, error } = await supabase
    .from('team_members')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true })
    .limit(6);

  if (error) {
    console.error('Unable to load team members', error.message);
    return [];
  }

  return (data as TeamMember[]) ?? [];
}

export default async function TeamPage() {
  const teamMembers = await getTeamMembers();

  return (
    <MarketingPage>
      <PageHero
        eyebrow="The people behind the lens"
        title="Our Team"
        subtitle="Meet the creative team behind Rub Shoots Photography, the people shaping each session from the first conversation to the final gallery."
      />

      <section className="section-pad">
        <div className="page-container">
          {teamMembers.length > 0 ? (
            <TeamMarquee members={teamMembers} />
          ) : (
            <div className="mx-auto max-w-2xl surface-card p-10 text-center">
              <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold">
                Team profiles are coming soon
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                The studio team is being curated for launch. Check back soon to meet the photographers, videographers, editors, and coordinators behind the work.
              </p>
            </div>
          )}
        </div>
      </section>
    </MarketingPage>
  );
}
