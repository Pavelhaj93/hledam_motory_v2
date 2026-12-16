import type {SlugRule} from 'sanity'

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * Required slug made of lowercase ASCII letters, digits and single hyphens.
 *
 * Dots are more than a style issue: the frontend middleware skips every path that contains
 * one (it treats them as static files), so a product with a dot in its slug returns 404.
 *
 * `allow` lists exact exceptions, e.g. "/" for the homepage document.
 */
export const validateSlug =
  ({allow = []}: {allow?: string[]} = {}) =>
  (Rule: SlugRule) =>
    Rule.required().custom((slug) => {
      const value = slug?.current
      if (!value || allow.includes(value) || SLUG_PATTERN.test(value)) return true
      return 'Slug smí obsahovat jen malá písmena bez diakritiky, číslice a pomlčky, např. „motor-2-0-hdi-ah03". Tečky, mezery ani velká písmena nepoužívejte, stránka by se nemusela zobrazit. Správný tvar vytvoří tlačítko Generate.'
    })
