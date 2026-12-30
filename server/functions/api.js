const mongoose = require('mongoose')
const serverless = require('serverless-http')
const handle = serverless(require('../index'), {
    binary: ['application/pdf', ...(process.env.BINARY_CONTENT_TYPES || '').split(',').filter(Boolean)]
})

let connection
exports.handler = async (event, context) => {
    context.callbackWaitsForEmptyEventLoop = false
    const protocol = event.rawUrl ? new URL(event.rawUrl).protocol : event.headers?.['x-forwarded-proto']
    if (process.env.NETLIFY && !process.env.NETLIFY_DEV && !['https','https:'].includes(protocol)) {
        return { statusCode:403, headers:{'Cache-Control':'no-store'}, body:'HTTPS required' }
    }
    const path = event.path.replace(/^\/\.netlify\/functions\/api(?=\/|$)/, '/api')
    if (!path.startsWith('/api/')) return { statusCode: 404, body: 'Not found' }
    try {
        if (!connection || mongoose.connection.readyState === 0) {
            connection = mongoose.connect(process.env.MONGO_URL, {
                maxPoolSize: 4, serverSelectionTimeoutMS: 8000
            })
        }
        await connection
    } catch {
        connection = undefined
        return { statusCode: 503, body: JSON.stringify({ error: 'Database temporarily unavailable' }) }
    }
    return handle({ ...event, path }, context)
}
