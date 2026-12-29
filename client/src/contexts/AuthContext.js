import { createContext, useReducer, useEffect, useState } from 'react'
import { saveSession, forgetSession } from '../utils/adminAuth'

export const AuthContext = createContext()
export function authReducer(state,action) {
    if (action.type === 'LOGIN') return { user:action.payload }
    if (action.type === 'LOGOUT') return { user:null }
    return state
}

export const AuthContextProvider = ({children}) => {
    const [state,dispatch] = useReducer(authReducer,{user:null})
    const [authLoading,setAuthLoading] = useState(true)
    useEffect(()=>{
        let active=true
        localStorage.removeItem('user')
        const restore = async()=>{
            try {
                if (!localStorage.getItem('aveSession')) return
                const response = await fetch('/api/auth/session',{cache:'no-store'})
                if (!active) return
                if (response.status===401 || response.status===403) forgetSession()
                if (!response.ok) return
                const data = await response.json()
                if (active && data.csrf) dispatch({type:'LOGIN',payload:saveSession(data)})
            } catch { /* A failed session check never grants access. */ }
            finally { if (active) setAuthLoading(false) }
        }
        restore()
        function sync(event) {
            if (event.key==='aveSession' && !event.newValue) {
                forgetSession()
                dispatch({type:'LOGOUT'})
            }
        }
        window.addEventListener('storage',sync)
        return ()=>{active=false; window.removeEventListener('storage',sync)}
    },[])
    return <AuthContext.Provider value={{...state,dispatch,authLoading}}>{children}</AuthContext.Provider>
}
