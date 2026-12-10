import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { School, User, Mail, Phone } from 'lucide-react'
import { locale as localeParam } from 'next/root-params'

// Parent Hub is out of scope for the redesign: Japanese-only (English text stays
// inline, a documented exception to the "no hardcoded text" rule; see docs/decisions/0001).
export const metadata: Metadata = {
  title: 'Parent Hub — Hoshida Dispatch',
  description:
    'Lesson updates and announcements for parents of enrolled children at 念法幼稚園.',
  // Prevent search engines from indexing the parent hub — it contains
  // school-specific schedule and contact data that should not be publicly indexed.
  robots: { index: false, follow: false },
}

const newsItems = [
  {
    pip: 'bg-sun-deep',
    title: 'Term 1 Parent Information',
    body: 'Placeholder notice about the upcoming term, lesson format, and what to expect.',
    date: 'Mar 25',
  },
  {
    pip: 'bg-blue',
    title: 'Open Lesson — Wednesday, April 1 at 念法幼稚園',
    body: 'Open to new families considering signing up.',
    date: 'Apr 1',
  },
  {
    pip: 'bg-green',
    title: 'Regular Classes Begin — Wednesday, April 8',
    body: 'First regular lesson of the new term.',
    date: 'Apr 8',
  },
  {
    pip: 'bg-coral',
    title: 'No Lesson — Wednesday, April 16',
    body: 'Placeholder — national holiday.',
    date: 'Apr 16',
  },
]

export default async function ParentHubPage() {
  if ((await localeParam()) !== 'ja') notFound()

  return (
    <div lang="en" className="px-[5vw] py-12">
      <div className="mx-auto max-w-[1400px]">

        {/* Page header */}
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="text-[2.6rem] leading-[1.1] text-ink">
              Parent <em className="text-red italic">Hub</em>
            </h1>
            <p className="mt-2 text-[0.92rem] text-ink-soft">
              Lesson updates &amp; announcements · 念法幼稚園
            </p>
          </div>
          <div className="whitespace-nowrap rounded-full border border-ink/15 bg-white px-4 py-2 text-[0.8rem] font-semibold text-ink">
            Term 1 · April 2026
          </div>
        </div>

        {/* Module grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

          {/* News & Announcements */}
          <div className="rounded-[16px] border border-ink/15 bg-white p-6">
            <div className="mb-3.5 flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-[1.2px] text-ink-soft">
              <span className="h-0.5 w-[18px] flex-shrink-0 rounded bg-blue" />
              News &amp; Announcements
            </div>
            <div className="flex flex-col">
              {newsItems.map((item, i) => (
                <div
                  key={i}
                  className={`grid grid-cols-[auto_1fr_auto] items-start gap-3.5 rounded-[10px] px-2.5 py-3 transition-colors hover:bg-cream ${
                    i < newsItems.length - 1 ? 'border-b border-cream' : ''
                  }`}
                >
                  <span className={`mt-[5px] h-[9px] w-[9px] flex-shrink-0 rounded-full ${item.pip}`} />
                  <div>
                    <strong className="block text-[0.88rem] font-semibold leading-[1.35] text-ink">
                      {item.title}
                    </strong>
                    <span className="text-[0.78rem] leading-[1.5] text-ink-soft">{item.body}</span>
                  </div>
                  <span className="mt-0.5 whitespace-nowrap text-[0.7rem] font-medium text-ink-soft">
                    {item.date}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Lesson Schedule */}
          <div className="rounded-[16px] border border-ink/15 bg-white p-6">
            <div className="mb-3.5 flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-[1.2px] text-ink-soft">
              <span className="h-0.5 w-[18px] flex-shrink-0 rounded bg-coral" />
              Lesson Schedule
            </div>
            <div className="mb-5">
              <p className="text-[2.4rem] leading-[1.1] text-ink">
                Wednesday
              </p>
              <p className="mt-1 text-[0.85rem] font-medium text-ink-soft">Wednesdays · All day</p>
            </div>
            <div className="flex flex-col gap-2.5 border-t border-cream pt-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[8px] border border-ink/15 bg-cream text-ink-soft">
                  <School size={15} />
                </div>
                <div>
                  <span className="block text-[0.72rem] font-semibold uppercase tracking-[0.8px] text-ink-soft">School</span>
                  <span className="text-[0.88rem] font-semibold text-ink">念法幼稚園</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[8px] border border-ink/15 bg-cream text-ink-soft">
                  <User size={15} />
                </div>
                <div>
                  <span className="block text-[0.72rem] font-semibold uppercase tracking-[0.8px] text-ink-soft">Teacher</span>
                  <span className="text-[0.88rem] font-semibold text-ink">Mr. Brandon</span>
                </div>
              </div>
            </div>
            <p className="mt-4 text-[0.75rem] text-ink-soft">
              Makeup lesson dates will be announced in News &amp; Announcements.
            </p>
          </div>

          {/* What They're Learning */}
          <div className="rounded-[16px] border border-ink/15 bg-white p-6">
            <div className="mb-3.5 flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-[1.2px] text-ink-soft">
              <span className="h-0.5 w-[18px] flex-shrink-0 rounded bg-green" />
              This Term
            </div>
            <p className="text-[0.92rem] leading-[1.65] text-ink">
              This term we&apos;re focusing on everyday English vocabulary through games, conversation, and interactive activities.
            </p>
            <p className="mt-4 text-[0.78rem] text-ink-soft">Full curriculum details coming soon.</p>
          </div>

          {/* Contact */}
          <div className="rounded-[16px] border border-ink/15 bg-white p-6">
            <div className="mb-3.5 flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-[1.2px] text-ink-soft">
              <span className="h-0.5 w-[18px] flex-shrink-0 rounded bg-blue" />
              Contact
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-3 py-3 border-b border-cream">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-[10px] border border-ink/15 bg-cream text-ink-soft">
                  <Mail size={16} />
                </div>
                <div>
                  <strong className="block text-[0.82rem] font-semibold text-ink">Email</strong>
                  <span className="text-[0.78rem] text-ink-soft">contact@hoshidadispatch.com</span>
                </div>
              </div>
              <div className="flex items-center gap-3 py-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-[10px] border border-ink/15 bg-cream text-ink-soft">
                  <Phone size={16} />
                </div>
                <div>
                  <strong className="block text-[0.82rem] font-semibold text-ink">Phone</strong>
                  <span className="text-[0.78rem] text-ink-soft">070-1877-7490</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
