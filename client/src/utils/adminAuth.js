let csrf = ''
export const hasAdminSession = () => Boolean(csrf)
export const adminAuthHeaders = () => csrf ? { 'X-CSRF-Token':csrf } : {}

export function saveSession(data) {
    csrf = data.csrf
    localStorage.setItem('aveSession','1')
    return { email:data.email, isAdmin:data.isAdmin }
}

export function forgetSession() {
    csrf = ''
    localStorage.removeItem('aveSession')
}

export async function endSession() {
    const response = await fetch('/api/auth/logout',{
        method:'POST',headers:{...adminAuthHeaders(),'Content-Type':'application/json'},body:'{}'
    })
    if (!response.ok && response.status !== 401) throw new Error('Sign out failed')
    forgetSession()
}
