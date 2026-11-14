import { Dispatch, SetStateAction, useState } from 'react'
import Arrow from './ui/Arrow'
import { SortType } from '../pages/collections/Collections'

type Props = {
    setSortType: Dispatch<SetStateAction<SortType>>
}

const SortProducts = ({ setSortType }: Props) => {
    const [sortBy, setSortBy] = useState(false)

    const sortHandler = (type: SortType) => {
        setSortType(type)
    }

    return (
        <div className="relative">
            <button
                onClick={() => setSortBy(true)}
                className="text-xs text-slate-600 uppercase font-semibold tracking-wider flex gap-2 items-center"
            >
                sort by{' '}
                <span className="w-2 h-2 border-b-2 border-r-2 rotate-45 border-slate-600 -translate-y-[2px]"></span>
            </button>

            <div
                className={`after:content-[""] after:absolute after:w-[100%] after:h-[25px] after:-top-[25px] absolute top-6 left-0 bg-white min-w-full rounded shadow-md z-10 flex flex-col ${sortBy ? '' : 'hidden'}`}
                onMouseLeave={() => setSortBy(false)}
            >
                <button
                    className="block min-w-full flex gap-2 text-xs font-normal text-left hover:bg-slate-100 px-2 py-2 items-center justify-between"
                    onClick={() => sortHandler('a')}
                >
                    Title <Arrow cssClass="-rotate-90 w-[10px]" fillColor="#0E1422" />
                </button>

                <button
                    className="block min-w-full flex gap-2 text-xs font-normal text-left hover:bg-slate-100 px-2 py-2 items-center justify-between"
                    onClick={() => sortHandler('z')}
                >
                    Title <Arrow cssClass="rotate-90 w-[10px]" fillColor="#0E1422" />
                </button>

                <button
                    className="block min-w-full flex gap-2 text-xs font-normal text-left hover:bg-slate-100 px-2 py-2 items-center justify-between"
                    onClick={() => sortHandler('min')}
                >
                    Price <Arrow cssClass="-rotate-90 w-[10px]" fillColor="#0E1422" />
                </button>

                <button
                    className="block min-w-full flex gap-2 text-xs font-normal text-left hover:bg-slate-100 px-2 py-2 items-center justify-between"
                    onClick={() => sortHandler('max')}
                >
                    Price <Arrow cssClass="rotate-90 w-[10px]" fillColor="#0E1422" />
                </button>
            </div>
        </div>
    )
}

export default SortProducts
