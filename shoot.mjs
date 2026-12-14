import { chromium } from 'playwright'
import { build } from 'esbuild'
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
const [arg = '1.5,5,6.9,8.6,11.5,13,15,16.9,18,22,25,28.7', width = '960', out = 'build/proofs'] = process.argv.slice(2)
const W = Number(width),
  H = Math.round((W * 27) / 64 / 2) * 2
const bundle = await build({ entryPoints: ['film.mjs'], bundle: true, write: false, target: 'es2022', metafile: true })
const files = ['surfaces'].flatMap((k) =>
  readdirSync('art/' + k).map((n) => [n, readFileSync('art/' + k + '/' + n).toString('base64')]),
)
const frames = arg.split(',').flatMap((part) => {
  const [a, b] = part.split(':').map((v) => Math.round(+v * 24))
  return b ? Array.from({ length: b - a }, (_, i) => a + i) : [a]
})
const pipe = out.endsWith('.mp4')
if (!pipe) mkdirSync(out, { recursive: true })
// The clearance check in film.mjs runs in the same Chrome session as the render.
const browser = await chromium.launch({
  channel: 'chrome',
  args: [
    ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
    '--enable-unsafe-swiftshader',
    '--disable-background-timer-throttling',
    '--disable-gpu-watchdog',
  ],
})
let enc, exit
try {
  const p = await browser.newPage({ viewport: { width: W, height: H }, offline: true })
  p.on('pageerror', (e) => console.error(e.stack?.slice(0, 600)))
  p.on('console', (m) => {
    if (m.type() !== 'warning') console.log(m.text().slice(0, 900))
  })
  const fontCss = ['Barlow', 'Narrow', 'Anton', 'Yellowtail']
    .map(
      (name, i) =>
        '@font-face{font-family:' +
        name +
        ';src:url(data:font/woff2;base64,' +
        readFileSync('art/' + ['title', 'narrow', 'anton', 'yellowtail'][i] + '.woff2').toString('base64') +
        ')}',
    )
    .join('')
  // Rasterize the game SVG with the same browser font metrics as the HUD.
  await p.setContent(
    '<style>' +
      fontCss +
      readFileSync('art/logo.css', 'utf8') +
      ':root,html,body{background:transparent!important;margin:0}main{width:1080px;padding:70px}</style><main>' +
      readFileSync('art/logo.svg', 'utf8') +
      '</main>',
  )
  await p.evaluate(async () => {
    await document.fonts.ready
  })
  const mark = await p.locator('main').screenshot({ omitBackground: true })
  await p.setContent('<style>' + fontCss + '</style>')
  await p.addScriptTag({ content: bundle.outputFiles[0].text })
  await p.evaluate((args) => window.init(...args), [W, H, files])
  await p.evaluate(
    (data) => window.plates(data),
    ['library.png']
      .map((n) => [n, readFileSync('evidence/' + n).toString('base64')])
      .concat([['mark.png', mark.toString('base64')]]),
  )
  if (pipe) {
    enc = spawn(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        '24',
        '-vcodec',
        'mjpeg',
        '-i',
        '-',
        '-vf',
        'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
        '-color_primaries',
        'bt709',
        '-colorspace',
        'bt709',
        '-color_trc',
        'bt709',
        '-c:v',
        'libx264',
        '-crf',
        '17',
        '-preset',
        'fast',
        '-threads',
        '6',
        '-movflags',
        '+faststart',
        out,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    )
    exit = once(enc, 'exit')
  }
  const start = Date.now()
  // Keep a bounded queue. Each frame is compressed before leaving the browser.
  for (let i = 0; i < frames.length; i += 6) {
    const group = frames.slice(i, i + 6)
    const results = await p.evaluate((ns) => ns.map((n) => window.frame(n / 24)), group)
    for (const [j, data] of results.entries()) {
      const bytes = Buffer.from(data.split(',')[1], 'base64')
      if (bytes.length < 1500) throw Error('Empty frame ' + group[j])
      if (pipe) {
        if (!enc.stdin.write(bytes)) await once(enc.stdin, 'drain')
      } else writeFileSync(out + '/' + String(group[j]).padStart(4, '0') + '.jpg', bytes)
    }
    if (i % 48 === 0 || !pipe || i + 6 >= frames.length)
      console.log(group.at(-1), 'of', frames.at(-1), Math.round((Date.now() - start) / (i + group.length)), 'ms/frame')
  }
} finally {
  if (enc) enc.stdin.end()
  await browser.close()
  if (exit && (await exit)[0] !== 0) throw Error('encoder failed')
}
