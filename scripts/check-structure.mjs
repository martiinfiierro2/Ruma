// Auditoría de estructura: carpetas con responsabilidad definida, imports rotos y archivos sin usar.
// Se recorre el código desde src/main.jsx; todo .js/.jsx/.css que no se alcance es un archivo huérfano.
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve('src')
const allowed = new Set(['app', 'assets', 'components', 'config', 'features', 'pages', 'styles'])
const errors = []
const visited = new Set()

function files(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name)
    return entry.isDirectory() ? files(full) : [full]
  })
}

function visit(file) {
  if (visited.has(file)) return
  visited.add(file)
  const source = fs.readFileSync(file, 'utf8')
  const pattern = file.endsWith('.css') ? /@import\s+['"](\.[^'"]+)['"]/g : /(?:from\s+|import\s+)['"](\.[^'"]+)['"]/g
  for (const [, specifier] of source.matchAll(pattern)) {
    const target = path.resolve(path.dirname(file), specifier)
    const match = [target, `${target}.jsx`, `${target}.js`].find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile())
    if (!match) errors.push(`${path.relative(root, file)} importa un archivo inexistente: ${specifier}`)
    else if (/\.(jsx?|css)$/.test(match)) visit(match)
  }
  if (file.endsWith('.css')) for (const [, asset] of source.matchAll(/url\(['"]?(\.[^'")]+)['"]?\)/g)) {
    if (!fs.existsSync(path.resolve(path.dirname(file), asset))) errors.push(`Recurso CSS inexistente: ${asset}`)
  }
}

for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
  if (entry.isDirectory() && !allowed.has(entry.name)) errors.push(`Carpeta sin responsabilidad definida: src/${entry.name}`)
}
visit(path.join(root, 'main.jsx'))
const code = files(root).filter((file) => /\.(jsx?|css)$/.test(file))
for (const file of code) if (!visited.has(file)) errors.push(`Archivo sin usar: src/${path.relative(root, file)}`)

if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else console.log(`Estructura correcta: ${code.length} archivos alcanzables desde main.jsx, sin imports rotos ni huérfanos.`)
