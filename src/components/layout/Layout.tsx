import { lazy, Suspense } from 'react'
const Header = lazy(() => import('./Header'))

import Footer from './Footer'
import { Outlet, useLocation } from 'react-router-dom'
import { useToasts } from '../../store/slices/toastSlice'
import ToastComponent from '../ui/Toast'
import { AnimatePresence, motion } from 'framer-motion'

import NewsLetter from './NewsLetter'
import useResetScroll from '../../hooks/useResetScroll'
import useGTMPageView from '../../hooks/useGTMPageViews'
import Preloader from '../ui/Preloader'

const Layout = () => {
    useGTMPageView()
    useResetScroll()

    const allToasts = useToasts()
    const { pathname } = useLocation()

    return (
        <>
            <div id="toast-wrapper">
                <AnimatePresence mode="popLayout">
                    {allToasts.length > 0 && (
                        <motion.div
                            className="fixed top-10 right-0 z-10 flex flex-col-reverse gap-4 items-center justify-center z-20"

                            initial={{ x: '100%' }}
                            animate={{ x: -10 }}
                            exit={{
                                x: '100%',
                                transition: { type: 'tween', duration: 0.1 }, // Much lower stiffness = slower spring
                            }}
                            transition={{
                                type: 'spring',
                                stiffness: 400,
                                damping: 20,
                            }}
                        >
                            <ToastComponent toasts={allToasts} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            {pathname.includes('admin') ? (
                <Outlet />
            ) : (
                <>
                    {!pathname.includes('checkout') && <Header />}

                    <AnimatePresence mode="wait">
                        <main id="main" key={pathname}>
                            <Suspense fallback={<Preloader />}>
                                <Outlet />
                            </Suspense>
                        </main>
                    </AnimatePresence>

                    {!pathname.includes('checkout') && (
                        <>
                            <NewsLetter />
                            <Footer />
                        </>
                    )}
                </>
            )}
        </>
    )
}

export default Layout
