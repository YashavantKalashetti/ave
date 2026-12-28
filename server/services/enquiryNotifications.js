const sendEmail = require('./NodeMailer')
const path = require('node:path')

const escapeHtml = value => String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;')

function createNotifier(env, send = sendEmail) {
    const sender = env.EMAIL_NODEMAILER?.trim().toLowerCase()
    if (!env.PASSKEY_NODEMAILER?.trim() || !sender || !/^[a-z0-9._+-]+@gmail\.com$/.test(sender)) {
        console.warn('Self-email disabled. Check EMAIL_NODEMAILER and PASSKEY_NODEMAILER.')
        return async () => undefined
    }
    return async enquiry => {
        const { name, mobileNo, email, location, dimensions, requirements, createdAt } = enquiry
        const time = new Date(createdAt).toLocaleString('en-IN', {
            timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short'
        })
        const rows = [
            ['Name', name], ['Email', email], ['Mobile', mobileNo], ['Location', location],
            ['Dimensions', dimensions], ['Requirements', requirements], ['Submitted (IST)', time]
        ]
        const digits = String(mobileNo).replace(/\D/g, '')
        const phone = digits.length === 10 ? '91' + digits : digits
        const message = {
            from: { name: 'AVE Construction and Interiors', address: sender },
            to: { address: sender },
            replyTo: { address: email },
            subject: '🏗️ New website enquiry from ' + name.replace(/[\r\n]+/g, ' '),
            text: rows.map(([label, value]) => label + ': ' + value).join('\n'),
            html: `<div style="font:15px Arial,sans-serif;color:#222">
                <h2 style="background:#f5eedb;padding:16px">AVE Construction and Interiors</h2>
                <h3>New website enquiry</h3>
                <table>${rows.map(([label, value]) =>
                    `<tr><th align="left" valign="top" style="padding:6px">${label}</th>
                    <td style="padding:6px;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`
                ).join('')}</table>
                <p><a href="tel:+${phone}">Call customer</a> &nbsp; <a href="https://wa.me/${phone}">WhatsApp</a></p>
                <p>Reply to this email to contact the customer directly.</p></div>`
        }
        return send(message)
    }
}

function formatReplyHtml(message) {
    const gold = '#c8a96e'
    let inSignature = false
    const body = message.trim().split(/\r\n?|\n/).map((line, index) => {
        const safe = escapeHtml(line)
        if (/^warm regards[,.!]?$/i.test(line.trim())) inSignature = true
        if (inSignature) {
            return `<span style="color:${gold};font-weight:600;">${safe}</span>`
        }
        const greeting = index === 0 && line.match(/^((?:hello|hi|dear|greetings)\s+)(.+?)([,!]?)$/i)
        if (greeting) {
            const [, prefix, name, punctuation] = greeting
            return `<strong style="font-size:20px;font-weight:700;">${prefix}<span style="color:${gold};">${escapeHtml(name)}</span>${punctuation}</strong>`
        }
        return safe
    }).join('<br>')
    return `<div style="background:#fff;color:#262626;font:16px/1.6 Arial,sans-serif;">${body}</div>`
}

const socials = [
    ['Instagram', 'https://www.instagram.com/aveconstruction?igsh=em00MTRmdXd6MTNl'],
    ['Facebook', 'https://www.facebook.com/share/1Ewvkd4MV4/'],
    ['YouTube', 'https://youtube.com/@aveconstructionandinteriors?si=DiKMK3lcqO-y1Vwa']
]

function buildClientReply(message, files = []) {
    const year = new Date().toLocaleDateString('en-IN', { year: 'numeric', timeZone: 'Asia/Kolkata' })
    const copyright = `© ${year} AVE Construction and Interiors. All rights reserved.`
    const icons = socials.map(([name, url]) => `
        <td style="padding:0 14px">
            <a href="${escapeHtml(url)}"><img src="cid:${name}@ave-enquiry" alt="${name}"
                width="26" height="26" style="border:0;display:block"></a>
        </td>`).join('')
    const footer = `
        <div style="padding:36px 8px 16px;text-align:center;background:#fff;color:#262626;font:14px/1.6 Arial,sans-serif">
            <table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto">
                <tr>${icons}</tr>
            </table>
            <p style="margin:20px 0 4px">${escapeHtml(copyright)}</p>
        </div>`
    return {
        text: [message.trim(), '', ...socials.map(([name, url]) => name + ': ' + url),
            copyright].join('\n'),
        html: formatReplyHtml(message) + footer,
        attachments: [
            ...files.map(file => ({ filename: file.originalname, content: file.buffer })),
            ...socials.map(([name]) => ({
                path: path.join(process.env.LAMBDA_TASK_ROOT || path.resolve(__dirname, '..'), 'assets', 'email', name + '.png'),
                cid: name + '@ave-enquiry', contentDisposition: 'inline', contentType: 'image/png'
            }))
        ]
    }
}

module.exports = { createNotifier, escapeHtml, formatReplyHtml, buildClientReply, notifyAdmins: createNotifier(process.env) }
