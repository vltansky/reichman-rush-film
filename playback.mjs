import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { writeFileSync, mkdirSync } from 'node:fs'
const b = await chromium.launch({
  channel: 'chrome',
  args: ['--autoplay-policy=no-user-gesture-required'],
})
try {
  mkdirSync('build', { recursive: true })
  for (const name of process.argv.slice(2)) {
    const p = await b.newPage()
    const url = pathToFileURL(resolve(name)).href
    writeFileSync('build/play.html', '<!doctype html><video controls muted width="960"></video>')
    await p.goto(pathToFileURL(resolve('build/play.html')).href, { waitUntil: 'domcontentloaded' })
    await p.locator('video').evaluate((v, src) => { v.src = src }, url)
    await p.waitForFunction(
      () => document.querySelector('video').readyState > 0 || document.querySelector('video').error,
      null,
      { timeout: 8000 },
    )
    const info = await p.evaluate(() => {
      const v = document.querySelector('video')
      return { duration: v.duration, width: v.videoWidth, height: v.videoHeight, error: v.error?.message }
    })
    console.log(name, info)
    assert.equal(info.duration, 30)
    for (const t of [0, 2.35, 4.86, 7.34, 9.84, 12.35, 14.85, 15.95, 17.41, 19.88, 22.35, 24.94, 26.1, 27.4, 28.9]) {
      await p.evaluate((t) => {
        const v = document.querySelector('video')
        v.currentTime = t
        v.muted = true
        v.play().catch((e) => (document.title = e.message))
      }, t)
      await p.waitForFunction(
        (t) => {
          const v = document.querySelector('video')
          return !v.seeking && v.readyState >= 2 && v.currentTime >= t + 0.85
        },
        t,
        { timeout: 7000 },
      )
      const play = await p.evaluate(() => {
        const v = document.querySelector('video')
        v.pause()
        const q = v.getVideoPlaybackQuality()
        return [v.currentTime, q.totalVideoFrames, q.droppedVideoFrames]
      })
      console.log('seek', t, 'advanced to', ...play)
      assert.ok(play[1] > 0)
    }
    await p.close()
  }
} finally {
  await b.close()
}
