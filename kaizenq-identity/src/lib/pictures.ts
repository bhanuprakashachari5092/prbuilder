export const PICTURE_TYPES = 'image/jpeg,image/png,image/webp,image/gif'

/** The most characters all uploaded project pictures may take together. A saved portfolio must stay under 1 MB. */
const ALL_COVERS_LIMIT = 700_000

interface Shape {
  width: number
  height: number
  /** Crop to fill the shape exactly. Otherwise the whole picture is kept and only made smaller. */
  crop: boolean
  /** The most characters the finished picture may take. */
  limit: number
}

const PHOTO: Shape = { width: 400, height: 400, crop: true, limit: 70_000 }
const COVER: Shape = { width: 960, height: 720, crop: false, limit: 90_000 }

export const isUploadedPicture = (url?: string) => /^data:image\/(jpeg|png|webp|gif);base64,/i.test(url ?? '')

function draw(picture: ImageBitmap, shape: Shape, size: number, quality: number): string {
  const maxWidth = shape.width * size
  const maxHeight = shape.height * size
  const fit = shape.crop
    ? Math.max(maxWidth / picture.width, maxHeight / picture.height)
    : Math.min(1, maxWidth / picture.width, maxHeight / picture.height)
  const width = picture.width * fit
  const height = picture.height * fit
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(shape.crop ? maxWidth : width))
  canvas.height = Math.max(1, Math.round(shape.crop ? maxHeight : height))
  const pen = canvas.getContext('2d')
  if (!pen) throw new Error('This browser could not prepare the picture. Try another browser.')
  // JPEG has no see-through parts, so they become white instead of black.
  pen.fillStyle = '#ffffff'
  pen.fillRect(0, 0, canvas.width, canvas.height)
  pen.imageSmoothingQuality = 'high'
  pen.drawImage(picture, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height)
  return canvas.toDataURL('image/jpeg', quality)
}

/** Makes a picture small enough to be saved with the page itself, so no separate file storage is needed. */
async function shrink(file: File, shape: Shape, maxMb: number): Promise<string> {
  if (!PICTURE_TYPES.split(',').includes(file.type)) throw new Error('Choose a JPG, PNG, WebP or GIF picture.')
  if (file.size > maxMb * 1024 * 1024) throw new Error(`This picture is over ${maxMb} MB. Choose a smaller one.`)
  let picture: ImageBitmap
  try {
    picture = await createImageBitmap(file)
  } catch {
    throw new Error('This picture could not be opened. Choose another one.')
  }
  try {
    for (const size of [1, 0.75, 0.5, 0.35]) {
      for (const quality of [0.86, 0.72, 0.58]) {
        const result = draw(picture, shape, size, quality)
        if (result.length <= shape.limit) return result
      }
    }
  } finally {
    picture.close()
  }
  throw new Error('This picture could not be made small enough. Choose another one.')
}

export const preparePhoto = (file: File) => shrink(file, PHOTO, 5)

/** Pass the other project pictures already on the portfolio, so the total stays small enough to save. */
export async function prepareCover(file: File, others: (string | undefined)[]): Promise<string> {
  const cover = await shrink(file, COVER, 8)
  const used = others.reduce((total, url) => total + (isUploadedPicture(url) ? url!.length : 0), 0)
  if (used + cover.length > ALL_COVERS_LIMIT) {
    throw new Error('Your portfolio has no room for more uploaded pictures. Remove one, or paste a picture link here.')
  }
  return cover
}

/** The person's Google photo in a size that stays sharp. */
export const largeGooglePhoto = (url: string) => url.replace(/=s\d+(-c)?$/, '=s400-c')
