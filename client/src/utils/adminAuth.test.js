import { adminAuthHeaders, endSession, saveSession, forgetSession } from './adminAuth'

test('session marker holds no credentials and logout sends the CSRF header', async()=>{
    const fetch = global.fetch
    global.fetch = jest.fn(async()=>({ok:true}))
    try {
        const user=saveSession({email:'test@example.com',isAdmin:true,csrf:'sample'})
        expect(user).toEqual({email:'test@example.com',isAdmin:true})
        expect(localStorage.getItem('aveSession')).toBe('1')
        expect(localStorage.getItem('user')).toBeNull()
        expect(adminAuthHeaders()).toEqual({'X-CSRF-Token':'sample'})
        await endSession()
        expect(global.fetch.mock.calls[0][1].headers['X-CSRF-Token']).toBe('sample')
        expect(adminAuthHeaders()).toEqual({})
        expect(localStorage.getItem('aveSession')).toBeNull()
    } finally { forgetSession(); global.fetch=fetch }
})
