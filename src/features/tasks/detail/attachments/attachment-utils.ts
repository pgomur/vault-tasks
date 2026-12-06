export function isImage(type: string): boolean {
  return /^image\/(png|jpe?g|gif|webp|avif|bmp)$/u.test(type)
}

export function canOpen(type: string): boolean {
  return isImage(type) || /^(application\/pdf|text\/plain|audio\/[\w.+-]+|video\/[\w.+-]+)$/u.test(type)
}
