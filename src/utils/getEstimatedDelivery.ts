import { addBusinessDays, format } from 'date-fns'

const DELIVERY_BUSINESS_DAYS = 5

export const getEstimatedDelivery = (createdAt: string | Date): string => {
    const created = new Date(createdAt)

    if (Number.isNaN(created.getTime())) {
        return '3 to 5 business days'
    }

    return format(addBusinessDays(created, DELIVERY_BUSINESS_DAYS), 'EEEE, MMMM do')
}
