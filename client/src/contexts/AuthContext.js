import { createContext, useReducer, useEffect, useState } from 'react'

export const AuthContext = createContext();

export const authReducer = (state, action)=>{
  switch(action.type){
    case 'LOGIN' :
      localStorage.setItem("user", JSON.stringify(action.payload))
      return { user: action.payload }
    case 'LOGOUT' :
      localStorage.removeItem('user')
      return { user: null }
    default :
      return state
  }
}

export const AuthContextProvider = ({children}) =>{
  const [ state, dispatch ] = useReducer(authReducer, { user: null });
  const [ authLoading, setAuthLoading ] = useState(true);
  
  useEffect(()=>{
    try {
      const user = JSON.parse(localStorage.getItem('user') || 'null')
      const token = user?.token
      if (user && token) {
        const payload = JSON.parse(atob(token.split('.')[1]))
        const expired = typeof payload.exp === 'number' && payload.exp * 1000 < Date.now()
        if (!expired) {
          dispatch({type: 'LOGIN' , payload: user})
        } else {
          localStorage.removeItem('user')
        }
      } else {
        localStorage.removeItem('user')
      }
    } catch {
      localStorage.removeItem('user')
    }
    setAuthLoading(false)
  },[])

  return(
    <AuthContext.Provider value={{...state, dispatch, authLoading}}>
      { children }
    </AuthContext.Provider>
  )

}