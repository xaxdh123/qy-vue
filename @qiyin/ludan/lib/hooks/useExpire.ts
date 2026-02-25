import { ref } from 'vue'

export default function (system: string) {
  const baseUrl = `https://admin.qiyinbz.com/${system}/index.html`
  const lastModified = ref<string>('')
  
  async function fetchLastModified(): Promise<string | null> {
    try {
      const response = await fetch(baseUrl, { method: 'HEAD' })
      if (response.ok) {
        return response.headers.get('Last-Modified')
      }
      return null
    } catch (error) {
      console.error('获取Last-Modified失败:', error)
      return null
    }
  }

  async function init() {
    const headerValue = await fetchLastModified()
    if (headerValue) {
      lastModified.value = headerValue
    }
  }

  async function checkExpire(): Promise<boolean> {
    if (!lastModified.value) {
      await init()
      return false
    }
    
    const currentHeaderValue = await fetchLastModified()
    if (!currentHeaderValue) {
      return false
    }
    
    return currentHeaderValue !== lastModified.value
  }

  // 初始化时获取Last-Modified
  init()

  return {
    checkExpire,
    lastModified
  }
}
