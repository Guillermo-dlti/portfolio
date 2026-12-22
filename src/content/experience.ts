import type { Experience } from './types'

// Approved AUMOVIO copy only. Nothing internal: no code, screenshots, data or system names.
export const experience: Experience = {
  role: 'Software Engineering Intern at AUMOVIO',
  summary:
    'Guadalajara, March 2026 to today. I build web and desktop applications with C#, .NET, Angular and SQL Server, from the first requirement to release.',
  stat: {
    value: '30+',
    label: 'company locations use the shipping platform I work on',
  },
  cases: [
    {
      title: 'One workflow for every shipment',
      flow: ['Request', 'Validation', 'Invoicing', 'Shipment'],
      rows: [
        {
          label: 'The need',
          text: 'Domestic and international shipments had to run through one combined workflow.',
        },
        {
          label: 'What I did',
          text: 'Designed and built it end to end: database, backend logic, invoicing and validation rules.',
        },
        { label: 'Where it stands', text: 'Tested and approved for production release.' },
      ],
    },
    {
      title: 'Quarterly reports, automated',
      rows: [
        {
          label: 'The need',
          text: 'Reports on employee-reported cases across Mexican operations were pulled and prepared by hand.',
        },
        {
          label: 'What I am doing',
          text: 'Building the automated version, from data extraction to the finished report.',
        },
        { label: 'Where it stands', text: 'In development.' },
      ],
    },
    {
      title: 'Tooling status that updates itself',
      rows: [
        { label: 'The need', text: 'Keeping tooling status current was a manual task.' },
        { label: 'What I did', text: 'Moved the updates into scheduled database processes.' },
        {
          label: 'What changed',
          text: 'Status changes now happen on schedule, without anyone stepping in.',
        },
      ],
    },
    {
      title: 'Fewer tickets for routine work',
      rows: [
        { label: 'The need', text: 'Everyday operations depended on a developer.' },
        {
          label: 'What I did',
          text: 'Built self-service features and refined them with key users in weekly meetings.',
        },
        { label: 'What changed', text: 'Users handle more routine operations on their own.' },
      ],
    },
  ],
  also: [
    {
      title: 'Co-founder, Nivostech',
      text: 'Summer 2025. Put together a technical team, defined the web services we offered and led the outreach to local businesses.',
    },
    {
      title: 'Club de Algoritmia GDA',
      text: 'Since August 2024. Weekly competitive programming, and explaining strategies and complexity to other members.',
    },
  ],
}
