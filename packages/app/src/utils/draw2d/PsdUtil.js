/**
 * ---- 暂时弃用
 * PSD转JSON工具类
 */
// "tojson.js": "1.0.8",
import toJSON from 'tojson.js'
import { uuid, roundToNearestEven } from '@/utils/draw2d/Math.js'
import _ from 'lodash-es'

class PSDToJson {
  constructor() {
    this.json = this.getTransform()
  }

  async init(file) {
    let result = await toJSON(file)
    const { clipPath, workspace } = this.getClipPath(result.json[0])
    this.json.clipPath = clipPath
    this.json.objects.push(workspace)
    this.json.objects.push(...result.json)
    this.json.objects = this.json.objects.filter(
      (item) => item.id !== 'workarea'
    )

    let list = this.flattenTree(this.json.objects)
    // console.log('list', list)
    list = this.genFabricTypeList(list)
    // console.log('list', list)
    this.json.objects = list
    // console.log(this.json)
    return this.json
  }

  genFabricTypeList(list) {
    list.map((item, index) => {
      if (item.type === 'FontCustom') {
        item.type = 'textbox'
        // 取整双数
        item.fontSize = roundToNearestEven(item.fontSize * 0.95)
        item.width = roundToNearestEven(item.width * 1.05)
        item.fontFamily = 'dingding'
        list[index] = this.mergeObj(item, 'textbox')
      }
      if (item.type === 'Image') {
        item.type = 'image'
        list[index] = this.mergeObj(item, 'image')
      }
    })
    return list
  }

  mergeObj(oObj, type) {
    const targetImageObject = {
      angle: 0,
      backgroundColor: '',
      cropX: 0,
      cropY: 0,
      crossOrigin: 'anonymous',
      desc: {},
      fill: 'rgb(50,100,50)',
      fillRule: 'nonzero',
      filters: [],
      flipX: false,
      flipY: false,
      globalCompositeOperation: 'source-over',
      hasControls: true,
      height: 5315,
      id: uuid(),
      left: 0,
      name: '背景',
      opacity: 1,
      originX: 'left',
      originY: 'top',
      paintFirst: 'fill',
      scaleX: 1,
      scaleY: 1,
      selectable: true,
      shadow: null,
      skewX: 0,
      skewY: 0,
      src: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAADdc',
      stroke: null,
      strokeDashArray: null,
      strokeDashOffset: 0,
      strokeLineCap: 'butt',
      strokeLineJoin: 'miter',
      strokeMiterLimit: 4,
      strokeUniform: false,
      strokeWidth: 0,
      top: 0,
      type: 'image',
      version: '5.3.0',
      visible: true,
      width: 3593
    }

    const targetTextObject = {
      angle: 0,
      backgroundColor: '',
      desc: {},
      direction: 'ltr',
      fill: 'rgb(255, 255, 255)',
      fillRule: 'nonzero',
      flipX: false,
      flipY: false,
      fontFamily: 'dingding',
      fontSize: 66.66666,
      fontStyle: 'normal',
      fontWeight: 'normal',
      globalCompositeOperation: 'source-over',
      hasControls: true,
      height: 956,
      id: uuid(),
      left: 1861,
      lineHeight: 1.16,
      linethrough: false,
      minWidth: 20,
      name: 'あなたは私の运命の人と出会う ヤング去るスマト简',
      opacity: 1,
      originX: 'left',
      originY: 'top',
      overline: false,
      paintFirst: 'fill',
      path: null,
      pathAlign: 'baseline',
      pathSide: 'left',
      pathStartOffset: 0,
      scaleX: 1,
      scaleY: 1,
      selectable: true,
      shadow: '',
      skewX: 0,
      skewY: 0,
      splitByGrapheme: true,
      stroke: null,
      strokeDashArray: null,
      strokeDashOffset: 0,
      strokeLineCap: 'butt',
      strokeLineJoin: 'miter',
      strokeMiterLimit: 4,
      strokeUniform: false,
      strokeWidth: 1,
      styles: [],
      text: 'あなたは私の运命の人と出会う\rヤング去るスマト简',
      textAlign: 'left',
      textBackgroundColor: '',
      top: 2247,
      type: 'textbox',
      underline: false,
      version: '5.3.0',
      visible: true,
      width: 217,
      charSpacing: 0
    }

    const targetObject = type === 'image' ? targetImageObject : targetTextObject

    return this.customMerge(targetObject, oObj)
  }

  customMerge(target, source) {
    for (let key in source) {
      if (source.hasOwnProperty(key)) {
        if (typeof source[key] === 'object' && source[key] !== null) {
          if (!target[key]) {
            target[key] = Array.isArray(source[key]) ? [] : {}
          }
          this.customMerge(target[key], source[key])
        } else {
          target[key] = source[key]
        }
      }
    }
    return target
  }

  getClipPath(psdFile) {
    const { width, height } = psdFile
    const clipPath = {
      type: 'rect',
      version: '5.3.0',
      originX: 'left',
      originY: 'top',
      left: 0,
      top: 0,
      width: width,
      height: height,
      fill: 'rgba(255,255,255,1)',
      stroke: null,
      strokeWidth: 0,
      strokeDashArray: null,
      strokeLineCap: 'butt',
      strokeDashOffset: 0,
      strokeLineJoin: 'miter',
      strokeUniform: false,
      strokeMiterLimit: 4,
      scaleX: 1,
      scaleY: 1,
      angle: 0,
      flipX: false,
      flipY: false,
      opacity: 1,
      shadow: null,
      visible: true,
      backgroundColor: '',
      fillRule: 'nonzero',
      paintFirst: 'fill',
      globalCompositeOperation: 'source-over',
      skewX: 0,
      skewY: 0,
      rx: 0,
      ry: 0,
      selectable: true,
      hasControls: true
    }
    const workspace = {
      type: 'rect',
      version: '5.3.0',
      originX: 'left',
      originY: 'top',
      left: 0,
      top: 0,
      width: width,
      height: height,
      fill: 'rgba(255,255,255,1)',
      stroke: null,
      strokeWidth: 0,
      strokeDashArray: null,
      strokeLineCap: 'butt',
      strokeDashOffset: 0,
      strokeLineJoin: 'miter',
      strokeUniform: false,
      strokeMiterLimit: 4,
      scaleX: 1,
      scaleY: 1,
      angle: 0,
      flipX: false,
      flipY: false,
      // "opacity": 1,
      shadow: null,
      visible: true,
      backgroundColor: '',
      fillRule: 'nonzero',
      paintFirst: 'fill',
      globalCompositeOperation: 'source-over',
      skewX: 0,
      skewY: 0,
      rx: 0,
      ry: 0,
      id: 'workspace',
      selectable: false,
      hasControls: true
    }
    return { clipPath, workspace }
  }

  flattenTree(tree) {
    const result = []

    function traverse(nodes) {
      nodes.forEach((node) => {
        if (node.objects) {
          traverse(node.objects) // 递归遍历子节点
        } else {
          result.push(node) // 将当前节点添加到结果数组中
        }
      })
    }

    traverse(tree)
    return result
  }

  getTransform() {
    // 初始化
    const json = {
      version: '5.3.0',
      objects: [],
      clipPath: null
    }

    return json
  }
}

export default PSDToJson
