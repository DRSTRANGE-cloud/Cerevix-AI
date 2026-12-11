import { lazy, Suspense } from "react"
import { createBrowserRouter, Navigate } from "react-router"
import Protected from "./features/auth/components/Protected"
import Login from "./features/auth/pages/Login"
import Register from "./features/auth/pages/Register"
import Interview from "./features/interview/pages/Interview"
import AppLayout from "./layouts/AppLayout"

const ATS = lazy(() => import("./features/ats/pages/ATS"))
const MockInterview = lazy(() => import("./features/mockInterview/pages/MockInterview"))
const Dashboard = lazy(() => import("./features/dashboard/pages/Dashboard"))
const Home = lazy(() => import("./features/interview/pages/Home"))

const lazyPage = (element) => (
    <Suspense fallback={<main className="app-shell app-shell--center"><div className="skeleton-card" /></main>}>
        {element}
    </Suspense>
)

export const router = createBrowserRouter([
    {
        path: "/login",
        element: <Login />
    },
    {
        path: "/register",
        element: <Register />
    },
    {
        element: <AppLayout />,
        children: [
            {
                index: true,
                element: lazyPage(<Home />)
            },
            {
                path: "interview/:interviewId",
                element: <Protected><Interview /></Protected>
            },
            {
                path: "ats",
                element: <Protected>{lazyPage(<ATS />)}</Protected>
            },
            {
                path: "mock-interview",
                element: <Protected>{lazyPage(<MockInterview />)}</Protected>
            },
            {
                path: "dashboard",
                element: <Protected>{lazyPage(<Dashboard />)}</Protected>
            }
        ]
    },
    {
        path: "*",
        element: <Navigate to="/" replace />
    }
])
