import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import MobjePieChart from './MobjePieChart'
import { GET_ORDERS_BY_CATEGORY } from '../../../data/query/analytics.query'
import { renderWithProviders } from '../../../test/test-utils'

const { useQueryMock } = vi.hoisted(() => ({ useQueryMock: vi.fn() }))

vi.mock('@apollo/client', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@apollo/client')>()
    return { ...actual, useQuery: useQueryMock }
})

vi.mock('recharts', async () => {
    const { createElement } = await import('react')

    const withChildren =
        (testId: string) =>
        ({ children }: { children?: ReactNode }) =>
            createElement('div', { 'data-testid': testId }, children)

    return {
        ResponsiveContainer: withChildren('chart-container'),
        PieChart: withChildren('pie-chart'),
        Pie: withChildren('pie'),
        Cell: ({ fill }: { fill?: string }) =>
            createElement('div', { 'data-testid': 'cell', 'data-fill': fill }),
        Tooltip: () => null,
    }
})

const queryResult = (result: {
    data?: { ordersByCategory: { count: number; category: string }[] }
    error?: { message: string }
    loading?: boolean
}) => ({
    data: result.data,
    error: result.error,
    loading: result.loading ?? false,
    stopPolling: vi.fn(),
})

describe('MobjePieChart', () => {
    it('shows the loading placeholder and stops polling on unmount', () => {
        useQueryMock.mockReturnValue(queryResult({ loading: true }))

        const { unmount } = renderWithProviders(<MobjePieChart />)

        expect(screen.queryByText('Orders by category')).not.toBeInTheDocument()
        expect(screen.queryByText(/Sorry, no orders/)).not.toBeInTheDocument()

        const stopPolling = useQueryMock.mock.results[0].value.stopPolling
        unmount()
        expect(stopPolling).toHaveBeenCalledTimes(1)
    })

    it('shows the empty state when no orders have been made', () => {
        useQueryMock.mockReturnValue(queryResult({ data: { ordersByCategory: [] } }))

        renderWithProviders(<MobjePieChart />)

        expect(screen.getByText('Orders by category')).toBeInTheDocument()
        expect(screen.getByText(/Sorry, no orders has been made yet/)).toBeInTheDocument()
        expect(screen.queryAllByTestId('cell')).toHaveLength(0)
    })

    it('renders one colored cell per category', () => {
        useQueryMock.mockReturnValue(
            queryResult({
                data: {
                    ordersByCategory: [
                        { count: 3, category: 'Tshirts' },
                        { count: 5, category: 'Hoodies' },
                    ],
                },
            }),
        )

        renderWithProviders(<MobjePieChart />)

        const cells = screen.getAllByTestId('cell')
        expect(cells).toHaveLength(2)
        expect(cells[0]).toHaveAttribute('data-fill', 'rgba(99,102,241, 0.5)')
        expect(cells[1]).toHaveAttribute('data-fill', 'rgba(34,197,94, 0.5)')
        expect(useQueryMock).toHaveBeenCalledWith(GET_ORDERS_BY_CATEGORY, {
            pollInterval: 5000,
        })
    })

    it('falls back to the empty state when the query returns no data', () => {
        useQueryMock.mockReturnValue(queryResult({ error: { message: 'boom' } }))

        renderWithProviders(<MobjePieChart />)

        expect(screen.getByText(/Sorry, no orders has been made yet/)).toBeInTheDocument()
    })
})
