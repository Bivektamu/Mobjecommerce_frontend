import { useMemo, useState } from 'react'
const useSearch = <T,>(data: T[], getSearchText: (item: T) => string) => {
    const [params, setParams] = useState('')

    const filteredData = useMemo(() => {
        if (!params) return data
        const needle = params.toLowerCase()
        return data.filter((item) => getSearchText(item).toLowerCase().includes(needle))
    }, [params, data, getSearchText])

    return { filteredData, setParams, params }
}

export default useSearch
