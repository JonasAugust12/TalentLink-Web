'use client'

import { useCallback, useMemo, useState, type ChangeEvent } from 'react'

import type { ArtistContactForm, ArtistSocialForm } from './ArtistProfileContactTab'
import type { ArtistBasicProfileForm } from './ArtistProfileOverviewTab'

interface ArtistProfileForms {
  basic: ArtistBasicProfileForm
  contact: ArtistContactForm
  social: ArtistSocialForm
}

const EMPTY_BASIC_FORM: ArtistBasicProfileForm = {
  brief_bio: '',
  city: '',
  country: '',
  detail_bio: '',
  display_name: '',
  genres: [],
}

const EMPTY_CONTACT_FORM: ArtistContactForm = {
  email: '',
  phone_number: '',
}

const EMPTY_SOCIAL_FORM: ArtistSocialForm = {
  facebook_url: '',
  instagram_url: '',
  youtube_url: '',
}

function normalizeValue(value: string) {
  return value.trim()
}

function haveSameValues(first: string[], second: string[]) {
  if (first.length !== second.length) return false
  const normalizedFirst = [...first].sort()
  const normalizedSecond = [...second].sort()
  return normalizedFirst.every((value, index) => value === normalizedSecond[index])
}

export function useArtistProfileForms() {
  const [initialBasic, setInitialBasic] = useState(EMPTY_BASIC_FORM)
  const [initialContact, setInitialContact] = useState(EMPTY_CONTACT_FORM)
  const [initialSocial, setInitialSocial] = useState(EMPTY_SOCIAL_FORM)
  const [formBasic, setFormBasic] = useState(EMPTY_BASIC_FORM)
  const [formContact, setFormContact] = useState(EMPTY_CONTACT_FORM)
  const [formSocial, setFormSocial] = useState(EMPTY_SOCIAL_FORM)

  const hydrateForms = useCallback(({ basic, contact, social }: ArtistProfileForms) => {
    setInitialBasic(basic)
    setInitialContact(contact)
    setInitialSocial(social)
    setFormBasic(basic)
    setFormContact(contact)
    setFormSocial(social)
  }, [])

  const onBasicChange = useCallback(
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFormBasic((current) => ({ ...current, [event.target.name]: event.target.value }))
    },
    [],
  )

  const onContactChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setFormContact((current) => ({ ...current, [event.target.name]: event.target.value }))
  }, [])

  const onSocialChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setFormSocial((current) => ({ ...current, [event.target.name]: event.target.value }))
  }, [])

  const setGenres = useCallback((genres: string[]) => {
    setFormBasic((current) => ({ ...current, genres }))
  }, [])

  const commitBasic = useCallback((basic: ArtistBasicProfileForm) => {
    setFormBasic(basic)
    setInitialBasic(basic)
  }, [])

  const commitContact = useCallback((contact: ArtistContactForm) => {
    setFormContact(contact)
    setInitialContact(contact)
  }, [])

  const commitSocial = useCallback((social: ArtistSocialForm) => {
    setFormSocial(social)
    setInitialSocial(social)
  }, [])

  const hasGenreChanges = useMemo(
    () => !haveSameValues(formBasic.genres, initialBasic.genres),
    [formBasic.genres, initialBasic.genres],
  )

  const hasBasicChanges = useMemo(
    () =>
      normalizeValue(formBasic.display_name) !== normalizeValue(initialBasic.display_name) ||
      normalizeValue(formBasic.brief_bio) !== normalizeValue(initialBasic.brief_bio) ||
      normalizeValue(formBasic.detail_bio) !== normalizeValue(initialBasic.detail_bio) ||
      normalizeValue(formBasic.city) !== normalizeValue(initialBasic.city) ||
      normalizeValue(formBasic.country) !== normalizeValue(initialBasic.country) ||
      hasGenreChanges,
    [formBasic, hasGenreChanges, initialBasic],
  )

  const hasContactChanges = useMemo(
    () =>
      normalizeValue(formContact.email) !== normalizeValue(initialContact.email) ||
      normalizeValue(formContact.phone_number) !== normalizeValue(initialContact.phone_number),
    [formContact, initialContact],
  )

  const hasSocialChanges = useMemo(
    () =>
      normalizeValue(formSocial.youtube_url) !== normalizeValue(initialSocial.youtube_url) ||
      normalizeValue(formSocial.instagram_url) !== normalizeValue(initialSocial.instagram_url) ||
      normalizeValue(formSocial.facebook_url) !== normalizeValue(initialSocial.facebook_url),
    [formSocial, initialSocial],
  )

  return {
    commitBasic,
    commitContact,
    commitSocial,
    formBasic,
    formContact,
    formSocial,
    hasBasicChanges,
    hasContactChanges,
    hasGenreChanges,
    hasSocialChanges,
    hydrateForms,
    onBasicChange,
    onContactChange,
    onSocialChange,
    setGenres,
  }
}
