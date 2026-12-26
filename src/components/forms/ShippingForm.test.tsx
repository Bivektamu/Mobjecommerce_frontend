import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { HelmetProvider } from 'react-helmet-async'
import ShippingForm from './ShippingForm'
import { createTestStore } from '../../test/test-utils'
import { Address, Status, User } from '../../store/types'

const { useQueryMock, useMutationMock, updateAddressMock } = vi.hoisted(() => ({
    useQueryMock: vi.fn(),
    useMutationMock: vi.fn(),
    updateAddressMock: vi.fn(),
}))

vi.mock('@apollo/client', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@apollo/client')>()
    return {
        ...actual,
        useQuery: useQueryMock,
        useMutation: useMutationMock,
    }
})

const customer: User = {
    id: 'u1',
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@example.com',
    registeredDate: new Date('2026-01-01'),
    address: [],
    isActive: true,
    isVerified: true,
}

const renderForm = (
    options: {
        user?: User | null
        closeModal?: () => void
        setShipping?: (address: Address) => void
    } = {},
) => {
    const store = createTestStore({
        user: {
            status: Status.FULFILLED,
            error: null,
            users: [],
            user: options.user === undefined ? customer : options.user,
            action: null,
        },
    })

    return render(
        <Provider store={store}>
            <HelmetProvider>
                <ShippingForm
                    closeModal={options.closeModal ?? vi.fn()}
                    setShipping={options.setShipping}
                />
            </HelmetProvider>
        </Provider>,
    )
}

const fillAddress = (withLabel: boolean) => {
    if (withLabel) fireEvent.change(screen.getByLabelText('Label'), { target: { value: 'Home' } })
    fireEvent.change(screen.getByLabelText('Street Address'), {
        target: { value: '1 Market Street' },
    })
    fireEvent.change(screen.getByLabelText('City / Suburb'), { target: { value: 'Sydney' } })
    fireEvent.change(screen.getByLabelText('State'), { target: { value: 'NSW' } })
    fireEvent.change(screen.getByLabelText('postcode'), { target: { value: '2000' } })
    fireEvent.change(screen.getByLabelText('country'), { target: { value: 'Australia' } })
}

describe('ShippingForm', () => {
    beforeEach(() => {
        useMutationMock.mockReturnValue([updateAddressMock, { loading: false }])
        useQueryMock.mockReturnValue({ data: undefined, loading: false })
    })

    it('creates a first address for an authenticated customer', () => {
        const closeModal = vi.fn()
        renderForm({ closeModal })
        fillAddress(true)
        fireEvent.click(screen.getByRole('button', { name: /submit/i }))

        expect(updateAddressMock).toHaveBeenCalledTimes(1)
        expect(updateAddressMock).toHaveBeenCalledWith({
            variables: {
                input: expect.objectContaining({
                    id: null,
                    label: 'Home',
                    street: '1 Market Street',
                    city: 'Sydney',
                    state: 'NSW',
                    postcode: '2000',
                    country: 'Australia',
                }),
            },
        })
        expect(closeModal).toHaveBeenCalledTimes(1)
    })

    it('keeps guest checkout on the local setShipping path', () => {
        const setShipping = vi.fn()
        renderForm({ user: null, setShipping })
        fillAddress(false)
        fireEvent.click(screen.getByRole('button', { name: /submit/i }))

        expect(updateAddressMock).not.toHaveBeenCalled()
        expect(setShipping).toHaveBeenCalledTimes(1)
        expect(setShipping).toHaveBeenCalledWith(
            expect.objectContaining({
                label: 'guest',
                street: '1 Market Street',
                postcode: '2000',
            }),
        )
    })
})
