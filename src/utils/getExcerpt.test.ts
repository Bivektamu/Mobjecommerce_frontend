import { describe, expect, it } from 'vitest'
import getExcerpt from './getExcerpt'

describe('getExcerpt', () => {
    it('truncates a long text to the requested number of words', () => {
        const excerpt = getExcerpt('The quick brown fox jumps over the lazy dog', 4)
        expect(excerpt).toBe('The quick brown fox...')
    })

    it('returns the whole text when it is short enough', () => {
        const excerpt = getExcerpt('Just two words', 5)
        expect(excerpt).toBe('Just two words ')
    })
})
