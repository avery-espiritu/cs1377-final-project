export type Topic = {
  id: string
  /** Short label used in the lesson outline. */
  nav: string
  title: string
  sections: { heading?: string; body: string }[]
  img: { src: string; alt: string }
  quote?: string
  quoteBy?: string
  quoteUrl?: string
  terms: { term: string; definition: string }[]
}

export const TOPICS: Topic[] = [
  {
    id: 't1',
    nav: 'Background',
    title: 'Background for the Great Emu War',
    sections: [
      {
        body: 'In late 1932, wheat farmers in Western Australia asked their government for an unusual kind of request. They wanted soldiers with machine guns. To understand why, this section of the lesson will go over the context for the Great Emu War, as in who the farmers were, what the emus were doing, and what provoked this request.',
      },
      {
        body: 'Following World War I, a large number of discharged veterans who served in the war were given land by the Australian government to take up farming in Western Australia, particularly in the marginal farming land around Chandler and Walgoolan. Many had little farming experience, and the land at the edge of the wheatbelt was dry and hard to work.',
      },
      {
        body: 'Then, the Great Depression during the 1930s hit these farmers hard. In 1929, the government encouraged farmers to increase their wheat crops, as they promised assistance in the form of subsidies. This was a costly mistake, as wheat prices collapsed and the government failed to deliver on its promises. As such, by 1932, many families were already struggling to keep their land.',
      },
      {
        body: 'Emus are large flightless birds native to Australia. Emus regularly migrate after their breeding season, heading to the coast from the inland regions. In 1932, approximately 20,000 emus moved onto newly cleared farmland, where there was food and water. The emus consumed and spoiled the crops and left large gaps in fences, causing rabbits to enter and cause further damage. The state classed emus as vermin, so farmers were allowed to kill them, but there were far too many.',
      },
      {
        body: 'A group of ex-soldier farmers met the Minister of Defence, Sir George Pearce. As former soldiers, they were well aware of the effectiveness of machine guns from the war, and asked for them. Pearce agreed, seeing it as useful practice for the army and good publicity for the government.',
      },
    ],
    img: { src: '/Fallow_caused_by_emus.jpg', alt: 'Fallow caused by emus.' },
    terms: [
      { term: 'Soldier-settlement', definition: 'Farmland given to veterans after the First World War.' },
      { term: 'Wheatbelt', definition: 'The main wheat-growing region of Western Australia.' },
      { term: 'Vermin', definition: 'An animal the law treats as a pest that may be killed.' },
    ],
  },
  {
    id: 't2',
    nav: 'The campaign',
    title: 'What happened during the Great Emu War?',
    sections: [
      {
        body: 'In early November 1932, a small military unit arrived in the wheatbelt expecting a quick job. However, the emus had other plans. The “war” was led under the command of Major Gwynydd Purves Wynne-Aubrey Meredith. Meredith commanded two soldiers, Sergeant S. McMurray and Gunner J. O\'Halloran, who were both armed with two Lewis guns and 10,000 rounds of ammunition.',
      },
      {
        body: 'Rain delayed the start of the operation, and the wet weather let the emus spread out over a wider area. On November 2nd, the soldiers reached Campion and spotted about 50 emus, but the birds were out of range. Local settlers tried to herd them toward the guns, but the emus split into small groups and ran in different directions, which made them hard to target. The first burst of fire fell short, and the second killed only a few birds. Later that day the soldiers found a small flock and killed perhaps a dozen more.',
      },
      {
        body: 'On November 4th, Meredith set up an ambush near a local dam. More than 1,000 emus were seen heading toward it, and the gunners held their fire until the birds were close. But after only about 12 had been killed, the gun jammed, and the rest of the flock scattered before it could be fixed. No more emus were seen that day.',
      },
      {
        body: 'Over the next few days Meredith moved further south, with slightly more success. Emus can run at about 50 km/h (30 mph) and they seemed to be learning from the chaos. An army observer noted that each pack now appeared to have its own leader. It was a tall bird that kept watch while the others fed and raised the alarm when soldiers came near. Meredith even mounted a gun on a truck to chase them, but the truck could not keep up on the rough ground, and the ride was so bumpy that the gunner could not fire at all. By November 8th, about six days in, the soldiers had used roughly 2,500 rounds, and estimates of the emus killed ranged from 50 to 500.',
      },
    ],
    img: { src: '/Emu-War-1-750px.jpeg', alt: 'Soldiers with a Lewis gun during the Emu War.' },
    quote: 'If we had a military division with the bullet-carrying capacity of these birds it would face any army in the world… They can face machine guns with the invulnerability of tanks. They are like Zulus whom even dum-dum bullets could not stop.',
    quoteBy: 'Major G.P.W. Meredith',
    quoteUrl: 'https://trove.nla.gov.au/newspaper/article/18516559',
    terms: [
      { term: 'Lewis gun', definition: 'A light machine gun used in the First World War.' },
      { term: 'Ambush', definition: 'A surprise attack from a hidden position.' },
      { term: 'Royal Australian Artillery', definition: 'The branch of the army that operates large guns.' },
    ],
  },
  {
    id: 't3',
    nav: 'Who won',
    title: 'Who won the Emu War?',
    sections: [
      {
        body: 'Within a week the operation had become a national joke. After about a week the soldiers were withdrawn. Newspapers mocked the operation, and the issue was subsequently raised in Parliament. But the emus kept damaging crops, the farmers asked again, and Meredith returned in mid-November. The operation ended for good on December 10th, 1932.',
      },
      {
        body: 'Meredith reported 986 kills using 9,860 rounds, about ten bullets for every bird. He claimed many more died later from their injuries. Even so, the emu population was barely dented, which is why the emus are widely seen as the unofficial winners.',
      },
      {
        body: 'Farmers asked for military help again in later years and were turned down. Instead, the government paid bounties for each emu killed, which proved far more effective, and exclusion fences were extended to keep emus and rabbits off farmland. Today the emu is a protected species under Australian law, though culling can still be permitted to protect crops.',
      },
    ],
    img: { src: '/newspaper-article-emu.jpg', alt: 'Newspaper headline about the Emu War, 1932.' },
    terms: [
      { term: 'Bounty', definition: 'A payment for each pest animal killed.' },
      { term: 'Exclusion fence', definition: 'A long barrier fence that keeps animals off farmland.' },
      { term: 'Cull', definition: 'Killing some animals to reduce their numbers.' },
    ],
  },
]
