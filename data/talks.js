// Newest first. `date` is YYYY-MM-DD, or YYYY-MM when the day is unknown.
// `partners` are the people who shared the stage in the same session, `url` is optional.

const antonius = {
  name: 'Antonius Ryonathan Purwanto',
  url: 'https://www.linkedin.com/in/antoniusryonathanpurwanto/',
}

const talks = [
  {
    date: '2026-12-19',
    event: 'DevFest GDG Bandung 2026',
    title: 'Engineers Design Now, Designers Code Now. Good Luck.',
    partners: [antonius],
    links: [
      { label: 'Slides', url: 'https://pptdevfest.ryoodesign.com/' },
      { label: 'Event', url: 'https://tickets.gdgbandung.com/devfest-gdg-bandung-2026' },
    ],
  },
  {
    date: '2026-12-03',
    event: 'AI in Action: Ask Me Anything',
    place: 'Online',
    title: 'AI coding workflow / ADE panel',
    partners: [
      { name: 'Faiz Intifada', url: 'https://www.linkedin.com/in/faizintifada' },
      { name: 'Ginanjar Noviawan', url: 'https://www.linkedin.com/in/ginanjarnoviawan/' },
      { name: 'Galih Pratama', url: 'https://galihpratama.com' },
    ],
    links: [{ label: 'Video', url: 'https://www.youtube.com/watch?v=THYQm_mIg_c' }],
  },
  {
    date: '2026-09-17',
    event: 'Menolak Ngantor',
    place: 'Online',
    title: 'Ngobrol Agak Serius Eps. 02: AI dan Designer',
    partners: [
      antonius,
      { name: 'Rizqi Nino Firmansyah', url: 'https://www.linkedin.com/in/ninofirms/' },
    ],
    links: [{ label: 'Video', url: 'https://www.youtube.com/watch?v=04UV6qDjF4I' }],
  },
  {
    date: '2026-06-11',
    event: 'Growth Talks x Menolak Ngantor',
    place: 'Online',
    title: 'Bekerja Remote, Berkarya Global',
    partners: [
      { name: 'Farhan Muhamad', url: 'https://www.linkedin.com/in/farhan-muhamad/' },
      { name: 'Fachri Febrian', url: 'https://www.linkedin.com/in/fachrifebrian/' },
    ],
    links: [{ label: 'Video', url: 'https://www.youtube.com/watch?v=k_se7jIwncI' }],
  },
  {
    date: '2026-05-16',
    event: 'Menolak Ngantor',
    place: 'Online',
    title: 'Ngobrol Agak Serius: Real-World AI Agent Usage for Mobile App Development',
    links: [{ label: 'Video', url: 'https://www.youtube.com/watch?v=rch4SDgYhlk' }],
  },
  {
    date: '2025-07-31',
    event: 'BandungDev Tech Meetup: Mobile Android & iOS',
    place: 'BLOCK71 Bandung',
    title: 'Talk show panel',
    links: [{ label: 'Event', url: 'https://luma.com/mi2fxo64' }],
  },
  {
    date: '2023-11-25',
    event: 'Techbinar II, Binus Bandung',
    title: 'Adventures in Android Engineering: A Glimpse into the Future',
    links: [
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1tlcVrrQSW8Y8aXS-TV0433RBXvnQSYAEugfK5OXfYjk/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2023-11-18',
    event: 'GDSC Tech Talk, Widyatama',
    title: 'Introduction to Tech Trends in 2023/2024',
    links: [
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/16YQAdLZzQUZKSSApE6rgi5TYhEsXN7LhbxBm-z_4sYQ/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2023-10-28',
    event: 'Juara Android 2023',
    title: 'Jetpack Compose Architecture and State',
    links: [
      {
        label: 'Demo',
        url: 'https://github.com/esafirm/kotlin-compose-playground/blob/main/src/main/kotlin/exp_architecture_component.kt',
      },
    ],
  },
  {
    date: '2023-10-07',
    event: 'Droidjam 2023',
    title: 'Save Development Time with Minimalism',
    links: [
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1WcVAN2X7nt0uz_WqwfCjBs1e-Ah0rWK7evlKxb4HNzU/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2023-03-18',
    event: 'BDD 2023',
    title: 'Taming a Large Android Project',
    links: [
      { label: 'Video', url: 'https://www.youtube.com/watch?v=aLCc9XG-Uqk&t=6366s' },
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1tj50g71v5Wt0n_dTFx01qq_YZC73t1cwsf9c7RYVCto/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2022-06-22',
    event: 'Ajaib x ADB',
    title: 'Faster Mobile App Iteration',
    links: [
      { label: 'Video', url: 'https://www.youtube.com/watch?v=6JRhkHioLbE' },
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1ateOmK3XR9t50OEBdX1bTIHrjmvxA1KTZpVO6Wg0nqU/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2021-09-26',
    event: 'Blibli x tiket.com Talk',
    title: 'Scaling The Navigation System in tiket',
    links: [
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1ibsju-2A7TvXarqYJFQCN5dn1ZiM7nNx7FlZPHXNvH4/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2021-09-23',
    event: 'Flutter Jakarta Online Meetup',
    title: 'Socket Programming for Fun and Profit (Flutter)',
    links: [
      { label: 'Video', url: 'https://youtu.be/Ih9xCjEDMco?t=322' },
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1zaEvSF62FRfh2cuXqfM7w3reIqWoBFCsFXoGknQedEk/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2021-06-15',
    event: 'Sekolah Beta - Kelas Daring Serial Hacker',
    title: 'Android App Development Tools State in 2021',
    links: [
      { label: 'Video', url: 'https://www.youtube.com/watch?v=pL7LQyywO4E' },
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1zaEvSF62FRfh2cuXqfM7w3reIqWoBFCsFXoGknQedEk/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2021-04-08',
    event: 'Android & Kotlin Dev Talks Indonesia 2021',
    title: 'Scaling Android App Development @ tiket.com',
    links: [
      { label: 'Video', url: 'https://www.youtube.com/watch?v=qhkNL0o7x3o' },
      {
        label: 'Slides',
        url: 'https://drive.google.com/file/d/11ZS4g1vgY8lAb7Cmj8WBOkc9q7YTI_2Z/view',
      },
    ],
  },
  {
    date: '2020-12',
    event: 'Bhinneka Sharing Session',
    title: 'CI/CD in Mobile App Development',
    links: [
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1xrBk7TxDz7BdqAl-SHD6asFxhXKn9H6uRy8-SIwUlqg/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2020-11',
    event: 'Binus International DSC, Android Adventure Quest',
    title: 'Android App Development in 2020',
    links: [
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/191t4A6sisOlnQH_t1wKMA9NSf7Ew-gye8IvkdGuVSLY/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2020-10-17',
    event: 'Devfest 2020 Jakarta',
    title:
      'Crisis to Change - How to create your own opportunities and building your developer career now in this situation',
    links: [{ label: 'Video', url: 'https://www.youtube.com/watch?v=tEHWD-KEh6k' }],
  },
  {
    date: '2020-09-25',
    event: 'Bukalapak Android Guild',
    title: 'Socket Programming for Fun and Profit',
    links: [
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1zNjmNUtyIxyyu_pzVoZ6RYyMBzpzClKicxw-qbC35k4/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2020-06',
    event: 'Bangkit',
    title: 'Image Classification with TFLite',
    links: [
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1R031q20Kjbrej0GBiV88uO8SWohotmK-m7ZN0vnCuP4/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2020-02',
    event: 'Global Diversity CFP Day Bandung 2020',
    title: 'Managing Demo for Tech Talk',
    links: [
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1nXWoGU_1TZcs7QXJ1qDWATGhQ8QdJHT5iOjfyeTByN8/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2019-12-08',
    event: 'Devfest 2019 Bandung',
    title: 'Android Performance, and How to Profile It',
    links: [
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1w61Zs5-qv6dwEBjrw0GsDyTSdMPYmzDea7j_Njj1Z5Q/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2019-11-23',
    event: 'Devfest 2019 Jakarta',
    title: 'Handling The New Gesture Navigation',
    links: [
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1CitAj5FNmboKvDkWpz_hLFXQpMU3hBSpyMmPpDNIWyc/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2019-09-28',
    event: 'Kotlin/Everywhere Bandung',
    title: 'Building DSL in Kotlin',
    links: [
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1-wji-2FQgaIaItNZW5MLV_90ZF6Jope1uOz60Si-e_Y/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2019-07-31',
    event: 'Bukalapak Android Guild',
    title: 'Android Performance, and How to Profile It',
    links: [
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1w61Zs5-qv6dwEBjrw0GsDyTSdMPYmzDea7j_Njj1Z5Q',
      },
    ],
  },
  {
    date: '2019-04-21',
    event: 'FOSTI UMS, Seminar Nasional',
    title: 'Secure Android Applications Workshop',
    links: [
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1xmNaF31SRjblg4WGwzcJjHi89yjwupmrPuuR39Kao1U/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2019-04-21',
    event: 'FOSTI UMS, Seminar Nasional',
    title: 'Secure Android Applications',
    links: [
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1qpBIr1g3z4hs6bqr3GdASAEH0EOPpZNF5RKeVYmSL6M/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2018-12',
    event: 'ADB Meetup #6',
    title: 'Kotlin Coroutine in Action',
    links: [
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1_34O6bccxqy8b3bfXBc-j2dseRM9qHWHQJXD1aWmK6Q/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2018-09-29',
    event: 'Android Developer Day - Bandung',
    title: 'Android Architecture Component in Action',
    links: [
      {
        label: 'Slides',
        url: 'https://docs.google.com/presentation/d/1_34O6bccxqy8b3bfXBc-j2dseRM9qHWHQJXD1aWmK6Q/edit?usp=sharing',
      },
    ],
  },
  {
    date: '2018-05-04',
    event: 'ADB Workshop #1',
    title: 'Create and Distribute Your Own Custom View Library',
    links: [
      {
        label: 'Slides',
        url: 'https://speakerdeck.com/esafirm/create-and-distribute-your-own-custom-view-library',
      },
    ],
  },
  {
    date: '2017-12-08',
    event: 'ADB Meetup #3',
    title: 'Exploring View-Base Application with Conductor',
    links: [
      {
        label: 'Slides',
        url: 'https://speakerdeck.com/esafirm/exploring-view-base-application-with-conductor',
      },
    ],
  },
  {
    date: '2016-11-01',
    event: 'ADB Meetup #1',
    title: 'Introduction to React Native',
    links: [
      {
        label: 'Slides',
        url: 'https://raw.githack.com/esafirm/esafirm.github.io/ghost-do/slide-intro-rn.html#/',
      },
    ],
  },
  {
    date: '2015-10-23',
    event: 'Dycode',
    title: 'Introduction to RxJava for Android',
    links: [
      {
        label: 'Slides',
        url: 'https://speakerdeck.com/esafirm/introduction-to-rxjava-for-android',
      },
    ],
  },
]

export default talks
