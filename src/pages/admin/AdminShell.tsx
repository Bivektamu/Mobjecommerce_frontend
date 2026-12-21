import { Suspense, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../../components/layout/AdminSidebar'
import BreadCrumbs from '../../components/layout/BreadCrumbs'

import AdminLogo from '../../components/ui/AdminLogo'
import ProgressLoader from '../../components/ui/ProgressLoader'

const AdminShell = () => {
    const { pathname } = useLocation()

    const [openPath, setOpenPath] = useState<string | null>(null)
    const isOpen = openPath === pathname

    return (
        <div className="admin-wrapper pt-12 md:pt-0">
            <header className="px-4 py-2 flex items-center justify-between md:hidden fixed top-0 left-0 w-full bg-white z-10">
                <AdminLogo />
                <button
                    type="button"
                    id="burger-menu"
                    className={`lg:hidden ${isOpen ? 'active' : ''}`}
                    onClick={() => setOpenPath(isOpen ? null : pathname)}
                >
                    <span></span>
                </button>
            </header>

            <Sidebar isOpen={isOpen} />

            <section className="w-full pl-4  md:pl-[200px] lg:pl-[240px] xl:pl-[340px] pb-4 lg:pb-12 xl:pr-12 pr-4 pt-8">
                <div className="h-[72px] flex items-center mb-12 justify-between">
                    <BreadCrumbs />
                </div>
                <Suspense fallback={<ProgressLoader />}>
                    <Outlet />
                </Suspense>
            </section>
        </div>
    )
}

export default AdminShell
