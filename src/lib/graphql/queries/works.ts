
/**
 * WPGraphQL queries — Works / Portfolio CPT
 *
 * Assumes a Custom Post Type registered as "work" with slug "works"
 * and custom fields exposed via ACF + WPGraphQL ACF.
 *
 * ACF field group "workField": client, type (list), copy (outcome), challenge, solution.
 */

import { gql } from 'graphql-request'

/** Fetch list of works (cards) — optionally filter by featured */
export const GET_WORKS = gql`
  query GetWorks($first: Int = 20, $after: String) {
    works(first: $first, after: $after, where: { status: PUBLISH }) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        id
        databaseId
        title
        slug
        date
        modified
        featuredImage {
          node {
            sourceUrl
            altText
            mediaDetails { width height }
          }
        }
        # Request only fields that exist in the ACF group: WPGraphQL rejects the whole query on an
        # unknown field. engagementKind and clientDescriptor (see WPWork type) go here and in
        # GET_WORK_BY_SLUG in the same deploy that creates those ACF fields.
        excerpt(format: RENDERED)
        workField {
          client
          type
          copy
        }
		  categories {
          nodes { id databaseId name slug }
        }
        tags {
          nodes { id databaseId name slug }
        }
      }
    }
  }
`

/** Fetch a single work by slug — full content */
export const GET_WORK_BY_SLUG = gql`
  query GetWorkBySlug($slug: ID!) {
    work(id: $slug, idType: SLUG) {
      id
      databaseId
      title
      slug
      date
      modified
	  content(format: RENDERED)
      featuredImage {
        node {
          sourceUrl
          altText
          mediaDetails { width height }
        }
      }
      excerpt(format: RENDERED)
      workField {
        client
        type
        copy
        challenge
        solution
      }
		categories {
        nodes { id databaseId name slug }
      }
      tags {
        nodes { id databaseId name slug }
      }
    }
  }
`