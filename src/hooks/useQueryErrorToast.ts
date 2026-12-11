import type { ApolloError } from '@apollo/client'
import { useEffect, useRef } from 'react'
import { useStoreDispatch } from '../store'
import { addToast } from '../store/slices/toastSlice'
import { Toast_Vairant } from '../store/types'
import { v4 } from 'uuid'

const useQueryErrorToast = (error: ApolloError | undefined) => {
    const lastMessage = useRef<string | null>(null)

    const dispatch = useStoreDispatch()
    useEffect(() => {
        if (!error) {
            lastMessage.current = null
            return
        }

        if (lastMessage.current === error.message) return

        lastMessage.current = error.message
        dispatch(
            addToast({
                id: v4(),
                variant: Toast_Vairant.WARNING,
                msg: error.message,
            }),
        )
    }, [error, dispatch])
}

export default useQueryErrorToast
