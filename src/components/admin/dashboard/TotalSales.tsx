import { useQuery } from '@apollo/client'
import { FaDollarSign } from 'react-icons/fa'
import { GET_SALES_ANALYTICS } from '../../../data/query/analytics.query'
import { useEffect } from 'react'
import TileLoader from '../../ui/TileLoader'
import useQueryErrorToast from '../../../hooks/useQueryErrorToast'

const TotalSales = () => {
    const { data, error, loading, stopPolling } = useQuery(GET_SALES_ANALYTICS, {
        pollInterval: 5000,
    })

    useQueryErrorToast(error)
    useEffect(() => {
        return () => stopPolling()
    }, [stopPolling])

    if (loading) {
        return <TileLoader cssClass="w-full h-32 bg-white" />
    }
    const salesAnalytics = data?.salesAnalytics

    return (
        <div className="bg-white p-4 rounded-xl text-sm shadow">
            <p className="font-medium text-slate-600 flex justify-between mb-4 items-center">
                <span>Total Sales</span>
                <span className="bg-slate-500 p-2 rounded-lg text-white">
                    <FaDollarSign />
                </span>
            </p>
            <p className="font-semibold text-xl mb-2">$ {salesAnalytics?.sales}</p>
            <p className="text-slate-400 text-xs">{salesAnalytics?.changeInSales}% vs last month</p>
        </div>
    )
}

export default TotalSales
