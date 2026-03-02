<template>
  <div>
    <div class="attribute-type-container">
      <el-row justify="space-between">
        <el-col :span="24">
          <proprietary-commodity
            :detail="props.detail"
            :config="props.config"
            @change="getGet"
            :widget="props.widget"
          />
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24" class="h-full">
          <el-form-item>
            <h3>商品介绍</h3>
          </el-form-item>
          <div id="editorId" style="min-height: 200px" />
        </el-col>
      </el-row>
      <el-row>
        <el-col>
          <logItem
            v-show="isReadOnly"
            :code="CODE_ENUM.COMMODITY_CODE + '-' + detail.sellingWareCode"
          />
        </el-col>
      </el-row>
    </div>
  </div>
</template>
<script setup>
import proprietaryCommodity from './proprietaryCommodity.vue'
import logItem from '@/components/Log'
import { CODE_ENUM } from '@qiyin/enum'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
import Quill from 'quill'
import { nextTick, onMounted, shallowRef } from 'vue'
import to from 'await-to-js'
import { request } from '@qiyin/utils'
import { ElMessage } from 'element-plus'

const props = defineProps({
  detail: {
    type: Object,
    default: null
  },
  config: {
    type: Array,
    default: () => []
  },
  widget: {
    type: Array,
    default: () => []
  }
})
const route = useRoute()
const isReadOnly = computed(
  () => route.name === ROUTE_NAME_ENUM.COMMODITY_DETAIL_ROUTE
)

const quillEditor = shallowRef()
const content = ref(props.detail?.sellingWareIntroduce)

watch(
  () => props.detail.sellingWareCode,
  () => {
    content.value = props.detail?.sellingWareIntroduce
  }
)

const wareAttrRelList = ref([])
const finishedProductCode = ref()

function getGet(value) {
  finishedProductCode.value = value?.finishedProductCode
  wareAttrRelList.value = value?.wareAttrRelList
}

onMounted(async () => {
  quillEditor.value = new Quill('#editorId', {
    theme: 'snow',
    modules: {
      toolbar: [
        ['bold', 'italic', 'underline', 'strike'], // 加粗，斜体，下划线，删除线
        ['blockquote', 'code-block'], // 引用，代码块

        [{ header: 1 }, { header: 2 }], // 标题级别
        [{ list: 'ordered' }, { list: 'bullet' }], // 有序列表，无序列表
        [{ script: 'sub' }, { script: 'sup' }], // 下标，上标
        [{ indent: '-1' }, { indent: '+1' }], // 减少缩进，增加缩进
        [{ direction: 'rtl' }], // 文字方向

        [{ size: ['small', false, 'large', 'huge'] }], // 字号
        [{ header: [1, 2, 3, 4, 5, 6, false] }], // 标题级别

        [{ color: [] }, { background: [] }], // 文字颜色，背景颜色
        [{ font: [] }], // 字体
        [{ align: [] }], // 对齐方式

        ['clean'], // 清除格式

        ['link', 'video', 'image'] // 链接，图片，视频
      ]
    }
  })
  await nextTick()
  quillEditor.value.getModule('toolbar').addHandler('image', async function () {
    // 确保编辑器获得焦点
    quillEditor.value.focus()

    // 获取当前选区，如果没有则设置为文档末尾
    let range = quillEditor.value.getSelection()
    if (!range) {
      const length = quillEditor.value.getLength()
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
        quillEditor.value.insertEmbed(range.index, 'image', res.urls)
        quillEditor.value.setSelection(range.index + 1)
      } else {
        ElMessage.error('上传失败')
      }
    }
  })
  await nextTick()
  // 设置 quillEditor 的默认值为 props.detail?.sellingWareIntroduce
  if (props.detail?.sellingWareIntroduce) {
    quillEditor.value.root.innerHTML = props.detail.sellingWareIntroduce
  }
})

function clickDtitor() {
  quillEditor.value.focus()
}

defineExpose({
  getForm() {
    return {
      finishedProductCode: finishedProductCode.value,
      wareAttrRelList: wareAttrRelList.value,
      sellingWareIntroduce: quillEditor.value.getSemanticHTML()
    }
  }
})
</script>
<style lang="scss" scoped>
.multi-default {
  border: 1px solid #cccccc;
  padding: 4px 12px;
  border-radius: 4px;
  width: 100%;
  min-height: 32px;
  > * {
    margin-right: 6px;
  }
}
.append-header {
  display: flex;
  align-items: center;
  h2 {
    margin-left: 6px;
  }
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
.table-btn {
  width: 100%;
  text-align: right;
  margin-bottom: 6px;
}
::deep(.ql-snow) {
  width: 100%;
}
</style>
