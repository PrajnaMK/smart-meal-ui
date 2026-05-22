import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('sm_token'))
  const [user, setUser] = useState(() => {
    const u = localStorage.getItem('sm_user')
    return u ? JSON.parse(u) : null
  })

  const login = (authResponse) => {
    localStorage.setItem('sm_token', authResponse.token)
    localStorage.setItem('sm_user', JSON.stringify({
      email: authResponse.email,
      name: authResponse.name,
      profileComplete: authResponse.profileComplete,
    }))
    setToken(authResponse.token)
    setUser({ email: authResponse.email, name: authResponse.name, profileComplete: authResponse.profileComplete })
  }

  const logout = () => {
    localStorage.removeItem('sm_token')
    localStorage.removeItem('sm_user')
    setToken(null)
    setUser(null)
  }

  const updateProfileStatus = (complete) => {
    const updated = { ...user, profileComplete: complete }
    localStorage.setItem('sm_user', JSON.stringify(updated))
    setUser(updated)
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout, updateProfileStatus }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
