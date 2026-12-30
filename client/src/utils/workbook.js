import writeExcelFile from 'write-excel-file/browser'

// Explicit string cells keep customer-entered text from becoming formulas.
export function sheet(name, rows, widths) {
    const data = rows.map(row => row.map(value => {
        if (value == null || value === '') return null
        if (typeof value === 'number' && Number.isFinite(value)) return { type:Number, value }
        return { type:String, value:String(value) }
    }))
    return { sheet:name, data, columns:widths?.map(width=>({width})) }
}

export function downloadWorkbook(sheets, filename) {
    return writeExcelFile(sheets).toFile(filename)
}
