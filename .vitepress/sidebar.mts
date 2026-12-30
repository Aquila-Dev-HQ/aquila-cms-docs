// The pages of the site in reading order. The config shows it and scripts/ checks the pages against it.
export default [
  {
    text: 'Getting started',
    items: [
      { text: 'Introduction', link: '/start/introduction' },
      { text: 'Installation', link: '/start/installation' },
      { text: 'Your first site', link: '/start/first-site' },
      { text: 'What a site contains', link: '/start/site-layout' },
      { text: 'Configuration', link: '/start/configuration' },
    ],
  },
  {
    text: 'The basics',
    items: [
      { text: 'Content types', link: '/basics/content-types' },
      { text: 'Fields', link: '/basics/fields' },
      { text: 'Migrations', link: '/basics/migrations' },
      { text: 'Drafts and trash', link: '/basics/drafts-and-trash' },
      { text: 'Lists of records', link: '/basics/records' },
      { text: 'The admin', link: '/basics/admin' },
      { text: 'Reading content', link: '/basics/reading-content' },
      { text: 'Showing content', link: '/basics/showing-content' },
    ],
  },
  {
    text: 'Pages',
    items: [
      { text: 'Overview and installing', link: '/pages/overview' },
      { text: 'Templates', link: '/pages/templates' },
      { text: 'Blocks', link: '/pages/blocks' },
      { text: 'Loading data', link: '/pages/loading-data' },
      { text: 'URLs and the home page', link: '/pages/urls' },
      { text: 'Errors', link: '/pages/errors' },
    ],
  },
  {
    text: 'Design system',
    items: [
      { text: 'Overview and installing', link: '/design/overview' },
      { text: 'Values', link: '/design/values' },
      { text: 'The Design screen', link: '/design/screen' },
      { text: 'Using the values in your Sass', link: '/design/sass' },
    ],
  },
  {
    text: 'Components',
    items: [
      { text: 'Overview and installing', link: '/components/overview' },
      { text: 'The blocks', link: '/components/blocks' },
      { text: 'Variants', link: '/components/variants' },
      { text: 'Styles', link: '/components/styles' },
    ],
  },
  {
    text: 'Going further',
    items: [
      { text: 'Extending a type', link: '/further/extending-a-type' },
      { text: 'Replacing an entity', link: '/further/replacing-an-entity' },
      { text: 'Startup errors', link: '/further/startup-errors' },
      { text: 'Databases', link: '/further/databases' },
      { text: 'Uploads', link: '/further/uploads' },
      { text: 'Limits', link: '/further/limits' },
      { text: 'Running in production', link: '/further/production' },
    ],
  },
  {
    text: 'Writing a module',
    items: [
      { text: 'Overview', link: '/modules/overview' },
      { text: 'Migrations', link: '/modules/migrations' },
      { text: 'Admin screens and field editors', link: '/modules/admin-plugins' },
      { text: 'Events', link: '/modules/events' },
    ],
  },
  {
    text: 'Reference',
    items: [
      { text: 'The <code>aquila</code> command', link: '/reference/cli' },
      { text: 'Properties', link: '/reference/properties' },
      { text: 'API reference', link: '/reference/api' },
      { text: 'Spring concepts used', link: '/reference/spring' },
    ],
  },
]
