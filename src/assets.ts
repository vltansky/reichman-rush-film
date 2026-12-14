import * as T from 'three'
const maps = new Map<string, T.Texture>()
export function surface(key: string) {
  const result = maps.get(key)
  // The navigation unit test builds only placement geometry with a stub canvas.
  if (!result && typeof window === 'undefined') return new T.Texture()
  if (!result) throw new Error('Missing surface ' + key)
  return result
}

type Files = [path: string, data: string][]
export async function loadSurfaces(files: Files) {

  const images = new T.TextureLoader().setPriority('high')
  await Promise.all(
    files.map(async ([path, data]) => {
      if (!path.endsWith('.jpg')) return
      const key = path.split('.')[0]
      const tex = await images.loadAsync('data:image/jpeg;base64,' + data)
      if (!/nor_gl|alpha|_rough$/i.test(key)) tex.colorSpace = T.SRGBColorSpace
      tex.wrapS = tex.wrapT = T.RepeatWrapping
      tex.anisotropy = 4
      maps.set(key, tex)
    }),
  )
}
