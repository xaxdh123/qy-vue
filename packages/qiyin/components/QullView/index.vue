<template>
    <div class="bg-white flex-1">
        <div id="editorId" v-html="qullData" class="min-h-[120px] flex-1" :style="{ height: editorHeight }" />
    </div>
</template>
<script setup lang="jsx">
import Quill from 'quill'
import to from 'await-to-js'
  import { request } from '@qiyin/utils'
const props = defineProps({
    qullData: {
        type: String,
        default: ''
    },
    editorHeight: { // 新增 prop 用于动态设置编辑器高度
        type: String,
        default: '120px' // 默认高度，与原有的 min-h-[120px] 保持一致
    },
    readOnly: {
        type: Boolean,
        default: false
    }
})
let quillEditor
onMounted(async () => {
  quillEditor = new Quill('#editorId', {
    readOnly: props.readOnly,
    theme: 'snow',
    modules: {
      toolbar: [
      ['bold', 'italic', 'underline', 'strike'], // 加粗，斜体，下划线，删除线
        // ['blockquote', 'code-block'], // 引用，代码块

        [{ header: 1 }, { header: 2 }], // 标题级别
        // [{ list: 'ordered' }, { list: 'bullet' }], // 有序列表，无序列表
        // [{ script: 'sub' }, { script: 'sup' }], // 下标，上标
        // [{ indent: '-1' }, { indent: '+1' }], // 减少缩进，增加缩进
        // [{ direction: 'rtl' }], // 文字方向

        // [{ size: ['small', false, 'large'] }] // 字号
        // [{ header: [1, 2, 3, 4, 5, 6, false] }], // 标题级别

        // [{ color: [] }, { background: [] }], // 文字颜色，背景颜色
        // [{ font: [] }], // 字体
        // [{ align: [] }], // 对齐方式

        // ['clean'], // 清除格式

        ['image'] // 链接，图片，视频
      ]
    }
  })
  await nextTick()
  quillEditor.root.addEventListener('paste', async (event) => {
    const items = (event.clipboardData || window.clipboardData).items
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        quillEditor.root.setAttribute('contenteditable', 'false')
        event.preventDefault() // 阻止默认行为，防止图片显示到富文本
        const file = items[i].getAsFile()
        const range = quillEditor.getSelection()
        if (file) {
          const formData = new FormData()
          formData.append('files', file)
          const [err, res] = await to(
            request({
              url: '/permission-api/common/uploads',
              method: 'POST',
              data: formData
            })
          )
          if (!err && res.urls) {
            quillEditor.insertEmbed(range.index, 'image', res.urls)
            quillEditor.root.setAttribute('contenteditable', 'false')
            const contentAfter = quillEditor.getContents(range.index + 1, 1)
            if (contentAfter.ops && contentAfter.ops.length > 0 && contentAfter.ops[0].insert && contentAfter.ops[0].insert.image) {
              quillEditor.deleteText(range.index + 1, 1)
            }
          } else {
            ElMessage.error('上传失败')
          }
          quillEditor.root.setAttribute('contenteditable', 'true')
          quillEditor.setSelection(range.index + 1)
        }
      }
    }
  })
  quillEditor.getModule('toolbar').addHandler('image', async function () {
    // 确保编辑器获得焦点
    quillEditor.focus()

    // 获取当前选区，如果没有则设置为文档末尾
    let range = quillEditor.getSelection()
    if (!range) {
      const length = quillEditor.getLength()
      range = { index: length, length: 0 }
    }

    const input = document.createElement('input')
    input.setAttribute('type', 'file')
    input.setAttribute('accept', 'image/*')
    input.click()

    input.onchange = async function () {
      const file = input.files[0]
      if (!file) return

      // 验证文件类型
      const fileName = file.name.split('.')
      const fileExt = fileName[fileName.length - 1].toLowerCase()
      const validTypes = ['png', 'jpg', 'jpeg', 'gif', 'webp']
      if (!validTypes.includes(fileExt)) {
        ElMessage.error('请上传图片格式文件!')
        return
      }

      // 验证文件大小 (5MB)
      if (file.size / 1024 / 1024 > 5) {
        ElMessage.error('上传文件大小不能超过5MB!')
        return
      }

      const formData = new FormData()
      formData.append('files', file)

      const [err, res] = await to(
        request({
          url: '/permission-api/common/uploads',
          method: 'POST',
          data: formData
        })
      )

      if (!err) {
        quillEditor.insertEmbed(range.index, 'image', res.urls)
        quillEditor.setSelection(range.index + 1)
      } else {
        ElMessage.error('上传失败')
      }
    }
  })
  await nextTick()
  // 设置 quillEditor 的默认值为 props.detail?.sellingWareIntroduce
  if (props.detail?.sellingWareIntroduce) {
    quillEditor.root.innerHTML = props.detail.sellingWareIntroduce
  }
})
function pasteHTML(html) {
  if (quillEditor && quillEditor.clipboard) {
    quillEditor.clipboard.dangerouslyPasteHTML(html || '')
  }
}
defineExpose({
    getQullData: () => {
        return quillEditor.getSemanticHTML()
    },
    quillEditor,
    pasteHTML
})
</script>
<style scoped>

</style>