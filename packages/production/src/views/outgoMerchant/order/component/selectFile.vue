<template>
  <el-dialog
    destroy-on-close
    width="1500px"
    @closed="emit('close')"
    :model-value="props.open"
    :title="`选择文件（大版号：${props.typesettings}）`"
  >
    <el-table
      v-loading="loading"
      ref="designsTableRef"
      border
      height="200px"
      :data="designs"
    >
      <designCols />
    </el-table>
    <div class="flex justify-end mt-2">
      <el-button @click="emit('close')">取消</el-button>
      <el-button @click="handleConfirm" type="primary">确认</el-button>
    </div>
  </el-dialog>
</template>
<script lang="tsx" setup>
import { TypesettingNewAPI, RequestAPI } from '@api/index'
import { ref, watch } from 'vue'
import { useCol } from '@qiyin/hooks'
import { ElMessage, ElTooltip } from 'element-plus'
import to from 'await-to-js'

const props = defineProps({
  open: Boolean,
  typesettings: [String, null]
})
const designs = ref([])
const designsTableRef = ref(null)
const loading = ref(false)
const emit = defineEmits(['close', 'confirm'])
async function setPDFPreview(path: string) {
  const [err, res] = await to(RequestAPI.fileRelease({ url: path }))
  if (err) return
  window.open(res.data, '_blank')
}

function handleConfirm() {
  const selection = designsTableRef.value?.getSelectionRows()
  emit('confirm', selection)
}

const { cols: designCols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      label: '文件名称',
      prop: 'fileName'
    },
    {
      label: '文件原始路径',
      prop: 'fileSrcPath'
    },
    {
      label: '文件路径',
      prop: 'filePath'
    },
    {
      prop: 'filePdfPath',
      width: 190,
      renderHeader(h) {
        return (
          <span>
            预览<span class="text-red-500">【跳转后三分钟有效】</span>
          </span>
        )
      },
      render(h, { row }) {
        return (
          <el-button
            text
            type="primary"
            onClick={() => setPDFPreview(row.filePdfPath)}
          >
            预览
          </el-button>
        )
      }
    },
    {
      label: '文件内容关键词',
      prop: 'fileContentKeyword'
    },
    {
      label: '文件颜色',
      prop: 'fileColor',
      render(h, { row }) {
        return (
          <div class="flex">
            {row.fileColor.split(',').map((color) => {
              return (
                <ElTooltip content={color} placement="top">
                  <div
                    style={`background-color: ${color}`}
                    class="w-3 h-3 mr-1"
                  ></div>
                </ElTooltip>
              )
            })}
          </div>
        )
      },
      showOverflowTooltip: false
    },
    {
      label: '文件尺寸',
      prop: 'fileSize',
      formatter(r, c, v) {
        return (v / 1024 / 1024).toFixed(2) + 'MB'
      }
    },
    {
      label: '长',
      prop: 'fileLength',
      width: 75
    },
    {
      label: '宽',
      prop: 'fileWidth',
      width: 75
    },
    {
      label: '设计文件',
      prop: 'designInfo'
    },
    {
      label: '文件图片',
      prop: 'thumbBase64',
      type: 'image'
    }
  ],
  {
    showOverflowTooltip: true
  }
)
async function init() {
  if (!props.typesettings) return
  loading.value = true
  const [err, res] = await to(
    TypesettingNewAPI.getTypesettingDetailsV2({
      code: props.typesettings
    })
  )
  if (!err) {
    designs.value = res.data.typesettingNewFileList
  }
  loading.value = false
}
watch(
  () => props.open,
  () => {
    if (!props.open) return
    if(!props.typesettings) {
      ElMessage.error('请先输入大版号')
      emit('close')
    }
    init()
  }
)
</script>
