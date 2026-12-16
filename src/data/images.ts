import type { ImageMetadata } from 'astro'
const originals = import.meta.glob<{default: ImageMetadata}>('../assets/*.jpg', { eager: true })
const generated = import.meta.glob<{default: ImageMetadata}>('../assets/generated/*.png', { eager: true })
export function photo(id: string) {
  const asset = originals['../assets/line_oa_chat_261216_' + id + '.jpg']
    ?? generated['../assets/generated/' + id + '.png']
  if (!asset) throw new Error('Missing photo: ' + id)
  return asset.default
}

// 許諾・出典・条件を確認できた事例のみ登録
export const cases: {image: string, treatment: string, conditions: string, source: string}[] = []
