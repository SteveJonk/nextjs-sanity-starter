import {ArrowRightIcon} from '@sanity/icons/ArrowRight'
import {defineField, defineType} from 'sanity'

// Deliberately strict: Next parses both ends as path patterns, so a stray `:`,
// `(` or `*` would fail the build of the whole site.
const PATH = /^\/([\w.~%-]+(\/|$))*$/
const FULL_URL = /^https?:\/\/[\w.-]+(:\d+)?([/?#][^\s:(){}*+\\]*)?$/

const withoutTrailingSlash = (path: string) => path.replace(/(.)\/$/, '$1')

/** A path the site sends on to another URL. Read by app/next.config.ts at build time. */
export const redirectType = defineType({
  name: 'redirect',
  title: 'Redirect',
  type: 'document',
  icon: ArrowRightIcon,
  description: 'Read when the website is built: a change here goes live with the next deploy.',
  fields: [
    defineField({
      name: 'source',
      title: 'From (old URL)',
      type: 'string',
      description: 'Only the path, e.g. /old-page',
      validation: (rule) =>
        rule
          .required()
          .custom(
            (value) =>
              !value ||
              PATH.test(value) ||
              'Start with a /; only letters, digits and - _ . ~ % are allowed. E.g. /old-page',
          ),
    }),
    defineField({
      name: 'destination',
      title: 'To',
      type: 'string',
      description: 'A path on this site (/new-page) or a full URL (https://…).',
      validation: (rule) =>
        rule.required().custom((value, {document}) => {
          if (!value) return true
          if (!PATH.test(value) && !FULL_URL.test(value)) {
            return 'Use a path like /new-page or a full URL (https://…) without : ( ) { } * + in it.'
          }
          const source = document?.source
          return (
            typeof source !== 'string' ||
            withoutTrailingSlash(source) !== withoutTrailingSlash(value) ||
            'A page cannot redirect to itself.'
          )
        }),
    }),
    defineField({
      name: 'statusCode',
      title: 'Type',
      type: 'number',
      description:
        'Browsers remember a permanent redirect, so pick a temporary one if the old URL may come back.',
      options: {
        list: [
          {title: '301 – Permanent (default)', value: 301},
          {title: '302 – Temporary', value: 302},
          {title: '307 – Temporary, keeps the request method', value: 307},
          {title: '308 – Permanent, keeps the request method', value: 308},
        ],
        layout: 'radio',
      },
      initialValue: 301,
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {source: 'source', destination: 'destination', statusCode: 'statusCode'},
    prepare: ({source, destination, statusCode}) => ({
      title: source,
      subtitle: destination && `${statusCode ?? 301} → ${destination}`,
    }),
  },
})
