[**Basic Maths v0.0.0**](../../../README.md)

***

[Basic Maths](../../../modules.md) / [components/SeoHead](../README.md) / SeoHeadProps

# Interface: SeoHeadProps

Defined in: components/SeoHead.tsx:5

## Properties

### description

> **description**: `string`

Defined in: components/SeoHead.tsx:9

Meta description for search snippets (roughly 150–160 characters).

***

### jsonLd?

> `optional` **jsonLd?**: `Record`\<`string`, `unknown`\> \| `Record`\<`string`, `unknown`\>[]

Defined in: components/SeoHead.tsx:17

Optional structured data objects (e.g. WebPage).

***

### keywords?

> `optional` **keywords?**: `string`

Defined in: components/SeoHead.tsx:13

Optional comma-separated or short list of focus keywords.

***

### path

> **path**: `string`

Defined in: components/SeoHead.tsx:11

Canonical path including leading slash (e.g. `/topics/addition`).

***

### title

> **title**: `string`

Defined in: components/SeoHead.tsx:7

Short page title (appended with site name unless `titleOnly` is true).

***

### titleOnly?

> `optional` **titleOnly?**: `boolean`

Defined in: components/SeoHead.tsx:15

When true, `title` is used as the full document title with no suffix.
