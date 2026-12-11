import { useAuth } from "../hooks/useAuth";
import { Navigate, useLocation } from "react-router";

const Protected = ({children}) => {
    const { checkingSession,user } = useAuth()
    const location = useLocation()


    if(checkingSession){
        return (
            <main className="app-shell app-shell--center">
                <div className="skeleton-card" aria-label="Checking session" />
            </main>
        )
    }

    if(!user){
        return <Navigate to={'/login'} state={{ from: `${location.pathname}${location.search}${location.hash}` }} replace />
    }
    
    return children
}

export default Protected
