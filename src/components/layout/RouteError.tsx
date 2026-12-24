import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom'

const RouteError = () => {
    const error = useRouteError()
    const message = isRouteErrorResponse(error)
        ? `${error.status} ${error.statusText}`
        : 'Something went wrong. Please try again.'
    return (
        <div className="py-32 text-center">
            <h1 className="text-5xl font-bold">Oops</h1>
            <p className="mt-4">{message}</p>
            <Link to="/" className="mt-6 inline-block underline">
                Back to home
            </Link>
        </div>
    )
}

export default RouteError
