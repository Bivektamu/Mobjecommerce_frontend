

import { AnimatePresence } from 'framer-motion'
import { Toast } from '../../store/types'
import ToastCard from './ToastCard'

type Props = {
    toasts: Toast[]
}

const ToastComponent = ({ toasts }: Props) => {
    return <AnimatePresence mode="popLayout">
        {
            toasts.map(toast =>
                <ToastCard
                    key={toast.id as string}
                    toast={toast} />

            )
        }
    </AnimatePresence>


}

export default ToastComponent