type Translate = (key: string) => string

export const getArtistProfileTabs = (t: Translate) => [
  { id: 'overview', label: t('profile.tabs.overview') },
  { id: 'media', label: t('profile.tabs.media') },
  { id: 'experience', label: t('profile.tabs.experience') },
  { id: 'contact', label: t('profile.tabs.contact') },
]

export const getVenueProfileTabs = (t: Translate) => [
  { id: 'overview', label: t('profile.tabs.overview') },
  { id: 'photos', label: t('profile.tabs.media') },
  { id: 'contact', label: t('profile.tabs.contact') },
  { id: 'details', label: t('profile.tabs.details') },
]
