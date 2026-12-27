import { normalizeLanguage } from '../i18n.js'
import { EN_BUNDLE, HI_BUNDLE } from './enHi.js'
import { BN_BUNDLE, TA_BUNDLE } from './bnTa.js'
import { GU_BUNDLE, MR_BUNDLE, TE_BUNDLE } from './teMrGu.js'

export const PORTAL_LOCALES = {
  en: EN_BUNDLE,
  hi: HI_BUNDLE,
  bn: BN_BUNDLE,
  ta: TA_BUNDLE,
  te: TE_BUNDLE,
  mr: MR_BUNDLE,
  gu: GU_BUNDLE,
}

export function getPortalBundle(lang) {
  return PORTAL_LOCALES[normalizeLanguage(lang)] || EN_BUNDLE
}

export function getCertificateCopy(lang) {
  return getPortalBundle(lang).certificate
}

export function getShellCopy(lang) {
  return getPortalBundle(lang).shell
}

export function getSiteText(siteId, lang) {
  const bundle = getPortalBundle(lang)
  return bundle.sites?.[siteId] || EN_BUNDLE.sites?.[siteId] || null
}
