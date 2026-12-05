import Close from './Close'
import { Toast, Toast_Vairant } from '../../store/types'
import { MouseEvent, useEffect } from 'react'
import { removeToast } from '../../store/slices/toastSlice'
import DangerSvg from './DangerSvg'
import InfoSvg from './InfoSvg'
import SuccessSvg from './SuccessSvg'
import { useStoreDispatch } from '../../store'
import WarnSvg from './WarnSvg'
import { motion } from 'framer-motion'

type Props = {
    toast: Toast
}

const ToastCard = ({ toast }: Props) => {
    const dispatch = useStoreDispatch()

    useEffect(() => {
        const timer = setTimeout(() => {
            dispatch(removeToast(toast.id))
        }, 2000)

        return () => clearTimeout(timer)
    }, [dispatch, toast.id])

    const clickHandler = (e: MouseEvent<HTMLButtonElement>) => {
        e.preventDefault()
        dispatch(removeToast(toast.id))
    }

    let spanC = '',
        logo
    switch (toast.variant) {
        case Toast_Vairant.SUCCESS:
            spanC = 'bg-green-600'
            logo = <SuccessSvg />
            break
        case Toast_Vairant.INFO:
            spanC = 'bg-blue-600'
            logo = <InfoSvg />
            break

        case Toast_Vairant.WARNING:
            spanC = 'bg-orange-600'
            logo = <WarnSvg />
            break
        default:
            spanC = 'bg-red-600'
            logo = <DangerSvg />
            break
    }

    return (
        <motion.div
            role="status"
            aria-live="polite"
            initial={{ x: '100%' }}
            animate={{ x: -10 }}
            exit={{
                x: '100%',
                transition: { type: 'tween', duration: 0.1 }, // Much lower stiffness = slower spring
            }}
            transition={{
                type: 'spring',
                stiffness: 400,
                damping: 20,
            }}
            className={
                'bg-black text-white relative p-4 flex items-center gap-4 rounded text-sm overflow-hidden'
            }
        >
            <div className="w-5 h-5">{logo}</div>
            {toast.msg}
            <span
                className={`w-[102%] absolute h-[4px] bottom-0 -left-1 animate-toast-bar ${spanC}`}
            ></span>
            <button
                type="button"
                aria-label="Dismiss notification"
                className="w-4 h-4 relative"
                onClick={clickHandler}
            >
                <Close classN="bg-white" />
            </button>
        </motion.div>
    )
}

export default ToastCard
