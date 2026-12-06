import { describe, expect, it } from 'vitest'
import type { ReactElement } from 'react'
import type { RouteObject } from 'react-router-dom'
import router from './router'

// Covers feature 11 (dead page and query cleanup): visiting /admin must land on
// the dashboard, so the admin route has an index redirect.
const adminRoute = (): RouteObject => {
    const root = router.routes.find((route) => route.path === '/')
    const admin = root?.children?.find((route) => route.path === '/admin')
    if (!admin) {
        throw new Error('router has no /admin route')
    }
    return admin
}

describe('router /admin entry point', () => {
    it('has an index route that redirects to the dashboard', () => {
        const indexRoute = adminRoute().children?.find((route) => route.index === true)

        expect(indexRoute).toBeDefined()

        const element = indexRoute?.element as ReactElement<{ to?: string; replace?: boolean }>
        expect(element.props.to).toBe('dashboard')
        expect(element.props.replace).toBe(true)
    })
})
