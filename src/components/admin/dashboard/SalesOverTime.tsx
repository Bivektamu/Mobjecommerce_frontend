import { useQuery } from '@apollo/client'

import SalesChart from './SalesChart'
import { GET_SALES_OVER_TIME } from '../../../data/query/analytics.query'
import useQueryErrorToast from '../../../hooks/useQueryErrorToast'

import { stripTypename } from '@apollo/client/utilities'
import { useEffect } from 'react'
import SquareLoader from '../../ui/SquareLoader'

const SalesOverTime = () => {
    const { data, error, loading, stopPolling } = useQuery(GET_SALES_OVER_TIME, {
        // fetchPolicy:'network-only',
        pollInterval: 5000,
    })

    useQueryErrorToast(error)
    useEffect(() => {
        return () => stopPolling()
    }, [stopPolling])

    if (loading) {
        return (
            <div className="xl:col-span-4 col-span-full  rounded-xl shadow h-[300px]">
                <SquareLoader square={1} cssClass="h-full" squareClass="h-full w-full bg-white" />
            </div>
        )
    }

    const salesOverTime = stripTypename(data?.salesOverTime)

    return (
        <div className="xl:col-span-4 col-span-full bg-white rounded-xl shadow">
            <p className="font-medium flex justify-between mb-4 items-center p-4 ">
                <span className="text-sm">Sales Over Time</span>
                <span className="text-xs text-slate-400">Sales (AUD)</span>
            </p>
            {salesOverTime.length < 1 ? (
                <div className="mb-4 text-slate-400 p-4 italic">
                    Sorry, no sales has been made yet over 30 days
                </div>
            ) : (
                <SalesChart data={salesOverTime} />
            )}
        </div>
    )
}

export default SalesOverTime
