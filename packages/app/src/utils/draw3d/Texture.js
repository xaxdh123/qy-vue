import * as THREE from 'three'
import World from './World'

export default class Texture {
  constructor() {
    this.world = new World()
    // 初始化事件发射器与纹理加载器
    this.loader = new THREE.TextureLoader()
  }

  /**
   * 统一应用纹理的基本设置。
   * @param {THREE.Texture} texture - 加载的纹理对象
   */
  applyTextureSettings(texture) {
    texture.flipY = false
    texture.colorSpace = THREE.SRGBColorSpace
    texture.generateMipmaps = true
    texture.minFilter = THREE.LinearMipmapLinearFilter
    texture.magFilter = THREE.LinearFilter
  }

  /**
   * 加载外部图片并生成纹理材质。
   * 返回Promise，异步处理纹理加载。
   * @param {string} path - 图片资源的路径
   * @param {Object} [options={}] - 可选参数，用于定义材质属性
   * @returns {Promise<THREE.MeshBasicMaterial>} - 返回带有纹理的材质
   */
  picMaterial(
    path,
    targetWidth = 200,
    targetHeight = 200,
    mode = 'cover',
    options = null
  ) {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.src = path
      img.crossOrigin = 'Anonymous'

      img.onload = () => {
        const dataURL = this.world.utils.processImageWithCanvas(
          img,
          targetWidth,
          targetHeight,
          mode
        )
        // 将 canvas 转换为纹理
        const texture = this.loader.load(dataURL)
        this.applyTextureSettings(texture)

        resolve(texture)
      }
      img.onerror = (error) => reject(error)
    })
  }

  /**
   * 创建颜色材质，支持自定义透明度、发光等高级属性。
   * @param {number|string} color - 颜色值或颜色的Hex码
   * @param {Object} [options={}] - 可选参数，用于定义材质的其他属性
   * @returns {Promise<THREE.MeshStandardMaterial>} - 返回颜色材质
   */
  colorMaterial(color, options = {}) {
    return new Promise((resolve) => {
      const material = new THREE.MeshStandardMaterial({
        color: color,
        opacity: options.opacity || 1.0,
        transparent: options.opacity < 1.0 || options.transparent || false, // 处理透明效果
        emissive: options.emissive || 0x000000,
        roughness: options.roughness || 0.5,
        metalness: options.metalness || 0.0,
        wireframe: options.wireframe || false
      })

      resolve(material)
    })
  }

  /**
   * 加载 Base64 或 Canvas 图片并生成材质，支持更新现有材质。
   * @param {string} dataURL - Base64格式的图片数据或Canvas图像URL
   * @param {THREE.Material} [material=null] - 可选，现有的材质对象，可用于更新纹理
   * @param {Object} [options={}] - 可选参数，定义材质属性
   * @returns {Promise<THREE.MeshBasicMaterial|THREE.Material>} - 返回生成或更新的材质
   */
  canvasMaterial(dataURL, material = null, options = {}) {
    return new Promise((resolve, reject) => {
      this.loader.load(
        dataURL,
        (loadedTexture) => {
          this.applyTextureSettings(loadedTexture)

          if (material && material.map) {
            material.map = loadedTexture
            material.needsUpdate = true
            resolve(material)
          } else {
            const newMaterial = new THREE.MeshStandardMaterial({
              map: loadedTexture,
              ...options
            })

            resolve(newMaterial)
          }
        },
        undefined,
        (error) => {
          console.error(error)
          reject(error)
        }
      )
    })
  }

  /**
   * 上传图片并根据指定模式调整图片大小以适应目标宽高。
   * @param {number} targetWidth - 目标宽度，canvas 的宽度。
   * @param {number} targetHeight - 目标高度，canvas 的高度。
   * @param {string} mode - 调整图片大小的模式，包括:
   *   - 'cover'：图片会裁剪以完全覆盖 canvas。
   *   - 'contain'：图片会缩放以适应 canvas，但不会裁剪。
   *   - 'fill'：图片会被拉伸以完全填满 canvas，不保持比例。
   *   - 'none'：图片按原尺寸显示，居中对齐，可能超出 canvas。
   *   - 'scale-down'：图片按原尺寸显示，如果超出 canvas 则按 contain 模式缩小。
   * @param {Object|null} options - 用于材质的附加选项，传递给 `THREE.MeshBasicMaterial`。
   * @returns {Promise<THREE.MeshBasicMaterial>} - 返回包含调整后图片的材质对象的 Promise。
   */
  uploadTexture(
    targetWidth = 200,
    targetHeight = 200,
    mode = 'cover',
    options = null
  ) {
    return new Promise((resolve, reject) => {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'image/*'
      input.style.display = 'none'

      input.click()

      input.onchange = () => {
        const file = input.files[0]
        if (file) {
          const reader = new FileReader()

          reader.onload = () => {
            const img = new Image()
            img.src = reader.result
            img.onload = () => {
              const dataURL = this.world.utils.processImageWithCanvas(
                img,
                targetWidth,
                targetHeight,
                mode
              )
              // 将 canvas 转换为纹理
              const texture = this.loader.load(dataURL)
              this.applyTextureSettings(texture)

              resolve(texture)
            }

            img.onerror = (error) => reject(error)
          }
          reader.readAsDataURL(file)
        } else {
          reject(new Error('No file selected'))
        }
      }
    })
  }
}
