<template>
  <div class="editor-wrapper w-full relative">
    <div ref="editorRoot" class="quill-root bg-white" />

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
import { ElMessage } from 'element-plus'

const props = defineProps({
  uploadFn: {
    type: Function,
    default: null
  },
  initialHtml: {
    type: String,
    default: ''
  },
  readOnly: {
    type: Boolean,
    default: false
  },
  height: {
    type: [Number, String],
    default: 'unset'
  }
})

const editorRoot = ref(null)
const imgToolbar = ref(null)
const showImageToolbar = ref(false)
const currentImg = ref(null)

let quill

// 保存事件处理函数引用，以便在 onBeforeUnmount 中正确移除
let _pasteHandler = null
let _mouseOverHandler = null
let _mouseOutHandler = null
let _toolbarMouseEnterHandler = null
let _toolbarMouseLeaveHandler = null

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
    readOnly: props.readOnly,
    theme: 'snow',
    modules: {
      toolbar: [
        ['bold', 'italic', 'underline', 'strike'],
        [{ header: 1 }, { header: 2 }],
        ['image']
      ]
    }
  })

  await nextTick()

  // paste 处理：把剪贴板中的图片上传并插入
  try {
    const editorRootEl = quill.root
    _pasteHandler = async (event) => {
      const items = (event.clipboardData || window.clipboardData).items
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          event.preventDefault()
          const file = items[i].getAsFile()
          const range = quill.getSelection()
          if (file && props.uploadFn) {
            const formData = new FormData()
            formData.append('files', file)
            const [err, res] = await to(props.uploadFn(file))
            if (!err && res && res.urls) {
              quill.insertEmbed(range.index, 'image', res.urls)
              quill.root.setAttribute('contenteditable', 'false')
              const contentAfter = quill.getContents(range.index + 1, 1)
              if (
                contentAfter.ops &&
                contentAfter.ops.length > 0 &&
                contentAfter.ops[0].insert &&
                contentAfter.ops[0].insert.image
              ) {
                quill.deleteText(range.index + 1, 1)
              }
            }
            quill.root.setAttribute('contenteditable', 'true')
            quill.setSelection(range.index + 1)
          }
        }
      }
    }
    editorRootEl.addEventListener('paste', _pasteHandler)
  } catch (e) {
    // 忽略
  }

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

    _mouseOverHandler = (e) => {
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

    _mouseOutHandler = (e) => {
      clearHideTimer()
      hideToolbarTimer = setTimeout(() => {
        showImageToolbar.value = false
        currentImg.value = null
      }, 180)
    }

    editorRootEl.addEventListener('mouseover', _mouseOverHandler)
    editorRootEl.addEventListener('mouseout', _mouseOutHandler)

    nextTick().then(() => {
      if (imgToolbar.value) {
        _toolbarMouseEnterHandler = () => {
          clearHideTimer()
          showImageToolbar.value = true
        }
        _toolbarMouseLeaveHandler = () => {
          clearHideTimer()
          hideToolbarTimer = setTimeout(() => {
            showImageToolbar.value = false
            currentImg.value = null
          }, 180)
        }
        imgToolbar.value.addEventListener('mouseenter', _toolbarMouseEnterHandler)
        imgToolbar.value.addEventListener('mouseleave', _toolbarMouseLeaveHandler)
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
      if (_pasteHandler) {
        editorRootEl.removeEventListener('paste', _pasteHandler)
      }
      if (_mouseOverHandler) {
        editorRootEl.removeEventListener('mouseover', _mouseOverHandler)
      }
      if (_mouseOutHandler) {
        editorRootEl.removeEventListener('mouseout', _mouseOutHandler)
      }
    }
    if (imgToolbar.value) {
      if (_toolbarMouseEnterHandler) {
        imgToolbar.value.removeEventListener('mouseenter', _toolbarMouseEnterHandler)
      }
      if (_toolbarMouseLeaveHandler) {
        imgToolbar.value.removeEventListener('mouseleave', _toolbarMouseLeaveHandler)
      }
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

/* 限制编辑器输入区域最大高度并启用内部滚动 */
.quill-root {
  max-height: 500px;
  overflow: auto;
}

.ql-container {
  height: v-bind(height);
}
</style>
