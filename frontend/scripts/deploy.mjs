// Copies the PHP backend and the built site into XAMPP, so the finished shop runs at
// http://localhost/footvault-shop. Safe to run again: uploaded images and config.local.php stay.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const htdocs = process.env.XAMPP_HTDOCS || 'C:/xampp/htdocs'
const target = path.join(htdocs, 'footvault-shop')

if (!fs.existsSync(htdocs)) {
  console.error(`XAMPP was not found at ${htdocs}. Set XAMPP_HTDOCS to your htdocs folder and try again.`)
  process.exit(1)
}
if (fs.existsSync(target) && fs.readdirSync(target).length && !fs.existsSync(path.join(target, 'helpers/bootstrap.php'))) {
  console.error(`${target} already holds something else. Nothing was copied.`)
  process.exit(1)
}

// Only the previous build's own files are cleared
fs.rmSync(path.join(target, 'assets'), { recursive: true, force: true })
fs.cpSync(path.join(root, 'backend'), target, { recursive: true })
fs.cpSync(path.join(root, 'frontend/dist'), target, { recursive: true })
console.log(`Copied to ${target}\nOpen http://localhost/footvault-shop`)
