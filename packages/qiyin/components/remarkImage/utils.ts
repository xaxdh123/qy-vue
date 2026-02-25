interface ParsedRemark {
  imageUrl: string
  text: string
}

/**
 * 从备注文本中解析图片URL和文本内容
 * @param remarkText 备注文本，格式为 [url:图片地址]备注文本
 */
export function parseRemarkText(remarkText: string): ParsedRemark {
  const match = remarkText?.match(/(\[url\:(.*?)\])(.*)/)
  if (match) {
    return {
      imageUrl: match[2],
      text: match[3]
    }
  }
  return {
    imageUrl: '',
    text: remarkText || ''
  }
}

/**
 * 格式化备注文本，移除图片URL部分
 */
export function formatRemarkText(text: string): string {
  const match = text.match(/(\[url\:.*?\])([\s\S]*)/)
  return match ? match[2] : text
}

/**
 * 解析备注文本，如果有图片则添加URL标记
 */
export function parseRemarkWithImage(text: string, imageUrl?: string): string {
  if (imageUrl) return `[url:${imageUrl}]${text}`
  return text
} 