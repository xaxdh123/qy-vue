<template>
  <div class="editor-wrapper relative">
    <div ref="editorRoot" class="quill-root" />

    <!-- 图片尺寸悬浮工具栏 -->
    <div
      ref="imgToolbar"
      v-show="showImageToolbar"
      class="image-toolbar"
      @mousedown.prevent
    >
      <button type="button" class="size-btn" @click="setImageWidth('10%')">
        10%
      </button>
      <button type="button" class="size-btn" @click="setImageWidth('30%')">
        30%
      </button>
      <button type="button" class="size-btn" @click="setImageWidth('50%')">
        50%
      </button>
      <button type="button" class="size-btn" @click="setImageWidth('70%')">
        70%
      </button>
      <button type="button" class="size-btn" @click="setImageWidth('100%')">
        100%
      </button>
      <button type="button" class="size-btn" @click="setImageWidth()">
        复原
      </button>
    </div>
  </div>
</template>

<script setup>
import {
  ref,
  onMounted,
  nextTick,
  defineProps,
  defineExpose,
  onBeforeUnmount
} from 'vue'
import Quill from 'quill'
import to from 'await-to-js'

import request from '@lib/utils/request'

const props = defineProps({
  uploadFn: {
    type: Function,
    default: null
  },
  initialHtml: {
    type: String,
    default: ''
  }
})

const editorRoot = ref(null)
const imgToolbar = ref(null)
const showImageToolbar = ref(false)
const currentImg = ref(null)

let quill

function setImageWidth(percent) {
  if (!currentImg.value) return
  if (!percent) {
    currentImg.value.style.width = null
    currentImg.value.style.maxWidth = null
    currentImg.value.setAttribute('data-width', null)
  } else {
    currentImg.value.style.width = percent
    currentImg.value.style.maxWidth = '100%'
    currentImg.value.setAttribute('data-width', percent)
  }
  showImageToolbar.value = false
}

function positionToolbarForImage(imgEl) {
  if (!imgEl || !imgToolbar.value) return
  const wrapper = imgEl.closest('.editor-wrapper')
  const wrapperRect = wrapper
    ? wrapper.getBoundingClientRect()
    : { left: 0, top: 0 }
  const imgRect = imgEl.getBoundingClientRect()
  const toolbarEl = imgToolbar.value
  const top = imgRect.top - wrapperRect.top - (toolbarEl.offsetHeight || 36) - 8
  const left = Math.max(8, imgRect.left - wrapperRect.left)
  toolbarEl.style.top = `${top}px`
  toolbarEl.style.left = `${left}px`
}
onMounted(async () => {
  quill = new Quill(editorRoot.value, {
    theme: 'snow',
    modules: {
      toolbar: [
        ['bold', 'italic', 'underline', 'strike'],
        [{ header: 1 }, { header: 2 }]
      ]
    }
  })

  await nextTick(() => {
    const editorRootEl = quill.root
    editorRootEl.addEventListener(
      'paste',
      async (event) => {
        const items = (event.clipboardData || window.clipboardData).items
        for (let i = 0; i < items.length; i++) {
          console.log('items[i]',items[i],2)
          if (items[i].type.indexOf('image') !== -1) {
            if (
              event.clipboardData &&
              event.clipboardData.files &&
              event.clipboardData.files.length
            ) {
              // event.preventDefault()
              //上传服务器并拿到返回的图片地址，插入到富文本中
            }
            const file = items[i].getAsFile()
            const length =  quill.selection.savedRange.index // quill.value.selection.savedRange.index
            if (file) {
              const formData = new FormData()
              formData.append('files', file)
              // const [err, res] = await to(props.uploadFn(file))
              const [err, res] = await to(
                request({
                  url: '/permission-api/common/uploads',
                  method: 'POST',
                  data: formData
                })
              )

              if (!err && res && res.urls) {
                let x = quill.root.innerHTML
                // 处理 x 里的 img 标签，将 base64 src 替换为 res.urls
                function replaceBase64ImgSrc(html, newSrc) {
                  // 匹配 img 标签且 src 以 data:image/ 开头的
                  return html.replace(
                    /(<img\b[^>]*\bsrc=['"])(data:image\/[^'"]+)(['"][^>]*>)/gi,
                    `$1${newSrc}$3`
                  )
                }
                x = replaceBase64ImgSrc(x, res.urls)
                quill.root.innerHTML = x

                // quill.value.insertEmbed(length, 'image', res.urls, 'api')
                quill?.setSelection(length)
                // quill.value.root.setAttribute('contenteditable', 'false')
                // const contentAfter = quill.value.getContents(range.index + 1, 1)
                // if (
                //   contentAfter.ops &&
                //   contentAfter.ops.length > 0 &&
                //   contentAfter.ops[0].insert &&
                //   contentAfter.ops[0].insert.image
                // ) {
                //   quill.value.deleteText(range.index + 1, 1)
                // }
              }
              // quill.value.root.setAttribute('contenteditable', 'true')
              // quill.value.setSelection(range.index + 1)
            }
          } else {
            // quill.value.root.setAttribute('contenteditable', 'true')
          }
        }
      }
    )
  })


  // toolbar image handler
  quill.getModule('toolbar').addHandler('image', async function () {
    quill.focus()
    let range = quill.getSelection()
    if (!range) {
      const length = quill.getLength()
      range = { index: length, length: 0 }
    }

    const input = document.createElement('input')
    input.setAttribute('type', 'file')
    input.setAttribute('accept', 'image/*')
    input.click()

    input.onchange = async function () {
      const file = input.files[0]
      if (!file) return

      const fileName = file.name.split('.')
      const fileExt = fileName[fileName.length - 1].toLowerCase()
      const validTypes = ['png', 'jpg', 'jpeg', 'gif', 'webp']
      if (!validTypes.includes(fileExt)) {
        // 使用 window.alert 避免循环依赖 element-plus
        window.alert('请上传图片格式文件!')
        return
      }

      if (file.size / 1024 / 1024 > 5) {
        window.alert('上传文件大小不能超过5MB!')
        return
      }

      if (props.uploadFn) {
        const [err, res] = await to(props.uploadFn(file))
        if (!err && res && res.urls) {
          quill.insertEmbed(range.index, 'image', res.urls)
          quill.setSelection(range.index + 1)
        } else {
          window.alert('上传失败')
        }
      }
    }
  })

  // hover image toolbar logic
  try {
    const editorRootEl = quill.root
    let hideToolbarTimer = null
    const clearHideTimer = () => {
      if (hideToolbarTimer) {
        clearTimeout(hideToolbarTimer)
        hideToolbarTimer = null
      }
    }

    const onRootMouseOver = (e) => {
      const t = e.target
      if (t && t.tagName === 'IMG') {
        currentImg.value = t
        nextTick().then(() => {
          positionToolbarForImage(t)
        })
        clearHideTimer()
        showImageToolbar.value = true
      }
    }

    const onRootMouseOut = (e) => {
      clearHideTimer()
      hideToolbarTimer = setTimeout(() => {
        showImageToolbar.value = false
        currentImg.value = null
      }, 180)
    }

    editorRootEl.addEventListener('mouseover', onRootMouseOver)
    editorRootEl.addEventListener('mouseout', onRootMouseOut)

    nextTick().then(() => {
      if (imgToolbar.value) {
        imgToolbar.value.addEventListener('mouseenter', () => {
          clearHideTimer()
          showImageToolbar.value = true
        })
        imgToolbar.value.addEventListener('mouseleave', () => {
          clearHideTimer()
          hideToolbarTimer = setTimeout(() => {
            showImageToolbar.value = false
            currentImg.value = null
          }, 180)
        })
      }
    })
  } catch (e) {
    // ignore
  }

  // set initial html
  if (props.initialHtml) {
    quill.root.innerHTML = props.initialHtml
  }
})

onBeforeUnmount(() => {
  try {
    const editorRootEl = quill && quill.root
    if (editorRootEl) {
      editorRootEl.removeEventListener('paste', () => {})
    }
  } catch (e) {}
})

// Expose quill instance and helpers
function pasteHTML(html) {
  if (quill && quill.clipboard) {
    quill.clipboard.dangerouslyPasteHTML(html || '')
  }
}

function getSemanticHTML() {
  return quill ? quill.root.innerHTML : ''
}

defineExpose({ quill, pasteHTML, getSemanticHTML, setImageWidth })
</script>

<style scoped>
.image-toolbar {
  position: absolute;
  z-index: 60;
  display: flex;
  gap: 6px;
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(0, 0, 0, 0.08);
  padding: 4px 6px;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.image-toolbar .size-btn {
  background: transparent;
  border: 0;
  padding: 4px 6px;
  font-size: 12px;
  cursor: pointer;
}

.image-toolbar .size-btn:hover {
  background: #f3f4f6;
  border-radius: 3px;
}
</style>
