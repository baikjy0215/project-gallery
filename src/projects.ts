export type Project = {
  title: string
  summary: string
  demo: string
  more?: { label: string; url: string }
  notes: [string, string][]
  scene?: 'cove' | 'papers'
  color?: string
}

export const projects: Project[] = [
  {
    title: 'Also Keen',
    summary: 'A private chat opens when two friends say yes to a plan.',
    scene: 'cove',
    demo: 'https://demo.alsokeen.com/',
    more: { label: 'Website', url: 'https://alsokeen.com/' },
    notes: [
      [
        'Why wait for two yeses?',
        'A Maybe lets you express interest without sending an invitation. Only a mutual yes opens a private chat, so nobody has to turn down a friend.',
      ],
      [
        'A circle for a day',
        'Try it solo with sample plans or invite up to seven friends to a 24-hour circle. Real-time messages and group RSVPs work without a permanent account.',
      ],
    ],
  },
  {
    title: 'Split Review',
    summary: 'Spot the wrong service, even when the totals match.',
    scene: 'papers',
    demo: 'https://baikjy0215.github.io/split-review/',
    more: { label: 'Source', url: 'https://github.com/baikjy0215/split-review' },
    notes: [
      [
        'Same total, different work',
        'A $2,000 order covers $800 of setup and $1,200 of data migration. Swapping data import for priority support leaves the total unchanged but breaks the match.',
      ],
      [
        'Matching in the browser',
        'I compared two models on synthetic invoices and chose Model2Vec. The React and TypeScript demo checks service descriptions locally and leaves uncertain allocations for a person to review.',
      ],
    ],
  },
]
