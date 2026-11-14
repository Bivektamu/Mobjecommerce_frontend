import { describe, expect, it } from 'vitest'
import { addToast, removeToast } from './toastSlice'
import { createTestStore } from '../../test/test-utils'
import { Toast_Vairant } from '../types'

describe('toast slice', () => {
    it('adds a toast', () => {
        const store = createTestStore()
        const toast = { id: 't1', variant: Toast_Vairant.SUCCESS, msg: 'Saved' }

        store.dispatch(addToast(toast))

        expect(store.getState().toasts.toasts).toEqual([toast])
    })

    it('does not add a duplicate message', () => {
        const store = createTestStore()
        const toast = { id: 't1', variant: Toast_Vairant.SUCCESS, msg: 'Saved' }

        store.dispatch(addToast(toast))
        store.dispatch(addToast({ ...toast, id: 't2' }))

        expect(store.getState().toasts.toasts).toEqual([toast])
    })

    it('removes a toast by id', () => {
        const store = createTestStore()
        const toast = { id: 't1', variant: Toast_Vairant.SUCCESS, msg: 'Saved' }
        store.dispatch(addToast(toast))

        store.dispatch(removeToast('t1'))

        expect(store.getState().toasts.toasts).toEqual([])
    })
})
