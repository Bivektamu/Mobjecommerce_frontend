type Props = {
    cssClass?: string
}

const ButtonSkeleton = ({ cssClass='' }: Props) => {
    return (
        <div className={` bg-slate-200 h-8 w-28  rounded-full animate-pulse ${cssClass}`}>
        </div>
    )
}

export default ButtonSkeleton