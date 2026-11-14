import { lazy } from 'react'
const Header = lazy(() => import('../layout/Header'))

import Footer from '../layout/Footer'
import { Outlet, useLocation } from 'react-router-dom'

import { useToasts } from '../../store/slices/toastSlice'
import ToastComponent from './Toast'

const Layout = () => {
    const allToasts = useToasts()

    const location = useLocation()

    if (location.pathname.includes('admin')) {
        return <Outlet />
    }

    return (
        <>
            <Header />
            <main id="main">
                {allToasts?.length > 0 && <ToastComponent toasts={allToasts} />}
                <Outlet />
            </main>
            <Footer />
        </>
    )
}

export default Layout
