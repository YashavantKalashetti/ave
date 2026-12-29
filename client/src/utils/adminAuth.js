export const getAdminToken = () => {
    try {
        const user = JSON.parse(localStorage.getItem('user') || 'null')
        return user?.token || ''
    } catch {
        return ''
    }
}

export const isJwtExpired = (token) => {
    if (!token || token.split('.').length < 2) return true
    try {
        const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')))
        if (typeof payload.exp !== 'number' || typeof payload.iat !== 'number') return true
        return Math.min(payload.exp, payload.iat + 8 * 3600) * 1000 < Date.now() + 5000
    } catch {
        return true
    }
}

export const adminAuthHeaders = () => {
    const token = getAdminToken()
    return token ? { Authorization: `Bearer ${token}` } : {}
}

export const appendAdminToken = (formData) => {
    const token = getAdminToken()
    if (token) formData.append('token', token)
    return token
}
