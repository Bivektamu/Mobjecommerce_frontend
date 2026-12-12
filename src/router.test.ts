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

const accountRoute = (): RouteObject => {
    const root = router.routes.find((route) => route.path === '/')
    const account = root?.children?.find((route) => route.path === '/account')
    if (!account) {
        throw new Error('router has no /account route')
    }
    return account
}

// Feature 17 nests the pages under a layout route, so the index redirect is a
// descendant rather than a direct child of /admin.
const findIndexRoute = (routes: RouteObject[]): RouteObject | undefined => {
    for (const route of routes) {
        if (route.index) return route
        const nested = findIndexRoute(route.children ?? [])
        if (nested) return nested
    }
    return undefined
}

describe('router /admin entry point', () => {
    it('has an index route that redirects to the dashboard', () => {
        const indexRoute = findIndexRoute(adminRoute().children ?? [])

        expect(indexRoute).toBeDefined()

        const element = indexRoute?.element as ReactElement<{ to?: string; replace?: boolean }>
        expect(element.props.to).toBe('dashboard')
        expect(element.props.replace).toBe(true)
    })
})

describe('router /account entry point', () => {
    it('has an index route that redirects to the orders page', () => {
        const indexRoute = findIndexRoute(accountRoute().children ?? [])

        expect(indexRoute).toBeDefined()

        const element = indexRoute?.element as ReactElement<{ to?: string; replace?: boolean }>
        expect(element.props.to).toBe('orders')
        expect(element.props.replace).toBe(true)
    })
})
