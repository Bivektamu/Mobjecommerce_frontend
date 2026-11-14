import { MouseEvent, ReactElement } from 'react'
import { LiaSpinnerSolid } from 'react-icons/lia'

type Props = {
    children: ReactElement | string
    clickHandler: (e: MouseEvent<HTMLButtonElement>) => void
    type: 'button' | 'submit' | 'reset'
    variant?: 'primary' | 'secondary'
    isLoading: boolean
}

const ButtonComponent = ({
    children,
    clickHandler,
    type = 'button',
    variant = 'primary',
    isLoading = false,
}: Props) => {
    return (
        <button
            disabled={isLoading}
            type={type}
            onClick={clickHandler}
            className={`${variant != 'secondary' ? 'bg-black text-white' : 'border-black'} border py-2 px-4 rounded text-center  text-sm`}
        >
            {children}
            {isLoading && <LiaSpinnerSolid className="size-6 ml-4 inline-block animate-spin " />}
        </button>
    )
}

export default ButtonComponent
