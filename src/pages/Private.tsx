import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../store/slices/authSlice'
import { Role, Status } from '../store/types'
import Preloader from '../components/ui/Preloader'

type Props = {
    requireRole: Role
    redirectTo: string
}

const PrivateRoute = ({ requireRole, redirectTo }: Props) => {
    const { isLoggedIn, user, status } = useAuth()

    if (status === Status.IDLE || status === Status.PENDING) return <Preloader />

    if (!isLoggedIn || user?.role !== requireRole) {
        return <Navigate to={redirectTo} replace />
    }

    return <Outlet />
}

export default PrivateRoute
