export type Topic = {
  id: string
  /** Short label used in the lesson outline. */
  nav: string
  title: string
  lede: string
  stats: { value: string; label: string }[]
  sections: { heading: string; body: string }[]
  /** Description of the image that goes here; shown in a placeholder until real images exist. */
  img: string
  quote?: string
  quoteBy?: string
  takeaways: string[]
  terms: { term: string; definition: string }[]
}

export const TOPICS: Topic[] = [
  {
    id: 't1',
    nav: 'Why it started',
    title: 'Why the army was sent after birds',
    lede: 'In late 1932, wheat farmers in Western Australia asked their government for an unusual kind of help: soldiers with machine guns. To see why, you need to know who the farmers were, what the emus were doing, and how hard times already were.',
    stats: [
      { value: '20,000', label: 'emus moved onto the farms' },
      { value: '1.9 m', label: 'how tall an adult emu can stand' },
      { value: '1932', label: 'the year of the Emu War' },
    ],
    sections: [
      {
        heading: 'Soldiers turned farmers',
        body: 'After the First World War ended in 1918, Australia offered land to returning soldiers through soldier settlement schemes. Thousands of veterans took up farms in Western Australia’s wheatbelt, in districts such as Campion and Walgoolan. Many had little farming experience, and the land at the edge of the wheatbelt was dry and hard to work.',
      },
      {
        heading: 'A bad time to lose a harvest',
        body: 'The Great Depression hit these farmers hard. Wheat prices collapsed, and help the government had promised did not fully arrive. By 1932 many families were already struggling to keep their land.',
      },
      {
        heading: 'Then the emus came',
        body: 'Emus are large flightless birds native to Australia. Each year after breeding season they migrate from the dry interior toward the coast. In 1932 about 20,000 of them moved onto newly cleared farmland, where there was food and water. They ate and trampled the wheat, and broke fences, which let rabbits in to do even more damage. The state classed emus as vermin, so farmers were allowed to kill them, but there were far too many.',
      },
      {
        heading: 'Asking for the army',
        body: 'A group of ex-soldier farmers met the Minister of Defence, Sir George Pearce. They knew what machine guns could do from the war, and asked for them. Pearce agreed, seeing it as useful practice for the army and good publicity for the government.',
      },
    ],
    img: 'Archival photo placeholder: emus crossing cleared wheat land, Western Australia',
    takeaways: [
      'The farmers were First World War veterans growing wheat',
      'About 20,000 emus migrated onto the farms in 1932',
      'Lost crops made Depression hardship worse',
      'Defence Minister Pearce agreed to send soldiers',
    ],
    terms: [
      { term: 'Soldier settlement', definition: 'Farmland given to veterans after the First World War.' },
      { term: 'Wheatbelt', definition: 'The main wheat-growing region of Western Australia.' },
      { term: 'Vermin', definition: 'An animal the law treats as a pest that may be killed.' },
    ],
  },
  {
    id: 't2',
    nav: 'The campaign',
    title: 'Machine guns against emus',
    lede: 'In early November 1932, a small military unit arrived in the wheatbelt expecting a quick job. The emus had other plans.',
    stats: [
      { value: '2', label: 'Lewis machine guns' },
      { value: '10,000', label: 'rounds of ammunition' },
      { value: '50 km/h', label: 'an emu’s top running speed' },
    ],
    sections: [
      {
        heading: 'A small force',
        body: 'Major G.P.W. Meredith of the Royal Australian Artillery led the operation. He brought two soldiers, two Lewis machine guns and 10,000 rounds of ammunition.',
      },
      {
        heading: 'First attempts',
        body: 'Rain delayed the start and spread the emus over a wider area. When the soldiers finally opened fire, the birds split into small groups and ran out of range. A few days later, at an ambush near a dam, around a thousand emus came toward the guns. The soldiers waited until the birds were close, but after only a few fell, the gun jammed and the rest escaped.',
      },
      {
        heading: 'The emus fight back, sort of',
        body: 'Emus can run at about 50 km/h (30 mph). Meredith tried mounting a gun on a truck to chase them, but the truck could not keep up on the rough ground, and the ride was so bumpy that the gunner could not aim. He also noticed that each group seemed to have a tall bird keeping watch while the others fed, ready to raise the alarm.',
      },
    ],
    img: 'Archival photo placeholder: soldier with a Lewis gun, 1932',
    quote: 'If we had a military division with the bullet-carrying capacity of these birds it would face any army in the world. They can face machine guns with the invulnerability of tanks.',
    quoteBy: 'Major G.P.W. Meredith, as reported in the press',
    takeaways: [
      'A small force with two Lewis guns',
      'Emus scattered in small groups and ran at about 30 mph',
      'A jammed gun and rough ground undermined the plan',
      'Each group seemed to post a lookout',
    ],
    terms: [
      { term: 'Lewis gun', definition: 'A light machine gun used in the First World War.' },
      { term: 'Ambush', definition: 'A surprise attack from a hidden position.' },
      { term: 'Royal Australian Artillery', definition: 'The branch of the army that operates large guns.' },
    ],
  },
  {
    id: 't3',
    nav: 'How it ended',
    title: 'Who won the Emu War?',
    lede: 'Within a week the operation had become a national joke. The harder question was how to end it.',
    stats: [
      { value: '986', label: 'emus reported killed' },
      { value: '9,860', label: 'rounds fired' },
      { value: '~10', label: 'bullets per emu killed' },
    ],
    sections: [
      {
        heading: 'Withdrawal and return',
        body: 'After about a week the soldiers were withdrawn. Newspapers mocked the operation, and it was raised in Parliament. But the emus kept damaging crops, the farmers asked again, and Meredith returned in mid-November. The operation ended for good on 10 December 1932.',
      },
      {
        heading: 'Counting the cost',
        body: 'Meredith reported 986 kills using 9,860 rounds, about ten bullets for every bird. He claimed many more died later from their injuries. Even so, the emu population was barely dented, which is why the emus are widely seen as the unofficial winners.',
      },
      {
        heading: 'What actually worked',
        body: 'Farmers asked for military help again in later years and were turned down. Instead, the government paid bounties for each emu killed, which proved far more effective, and exclusion fences were extended to keep emus and rabbits off farmland. Today the emu is a protected species under Australian law, though culling can still be permitted to protect crops.',
      },
    ],
    img: 'Archival photo placeholder: newspaper headline about the Emu War, 1932',
    takeaways: [
      'The army withdrew, returned, and stopped in December 1932',
      'About 10 rounds were fired per emu killed',
      'Bounties and fences replaced the military',
      'The emus are seen as the unofficial winners',
    ],
    terms: [
      { term: 'Bounty', definition: 'A payment for each pest animal killed.' },
      { term: 'Exclusion fence', definition: 'A long barrier fence that keeps animals off farmland.' },
      { term: 'Cull', definition: 'Killing some animals to reduce their numbers.' },
    ],
  },
]
