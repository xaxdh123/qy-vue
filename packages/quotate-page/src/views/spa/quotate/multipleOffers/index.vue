<template>
  <qy-dialog
    :layout="false"
    v-model="open"
    title="批量报价"
    @cancel="close"
    @opened="init"
    width="800"
    :destroy-on-close="true"
  >
    <div class="text-xs text-gray-500 -mt-6">
      (批量报价时部件属性关联公式不会被修改)
    </div>
    <el-tabs v-model="activeName" :stretch="true">
      <el-tab-pane label="传excel文件" name="product">
        <UploadFile @close="close" :prod="props.prod"></UploadFile>
      </el-tab-pane>

      <el-tab-pane label="手动输入" name="assembly">
        <div class="h-[420px]" v-loading="formModel().loading">
          <el-input
            v-model="textarea"
            class="w-full h-[350px]"
            type="textarea"
            :input-style="{
              height: '350px'
            }"
            :placeholder="placeAnOrder"
            @keydown.stop
          />
          <div class="flex justify-end mt-5">
            <el-button
              type="primary"
              class="mr-4"
              @click="quoteAndCopyPrice"
              :disabled="textarea === ''"
              v-loading="formModel().loading"
            >
              报价并复制价格</el-button
            >
            <el-button
              type="primary"
              class="mr-4"
              @click="save"
              :disabled="textarea === ''"
              v-loading="formModel().loading"
            >
              报价并导出excel</el-button
            >
            <el-button @click="open = false">取消</el-button>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </qy-dialog>
</template>
<script setup lang="jsx">
import UploadFile from './uploadFile.vue'
import formModel from '@/store/modules/formModel'
import { ref, defineProps, defineEmits } from 'vue'
import Exrel from '@/plugins/download'
import { ElButton, ElMessage, ElMessageBox } from 'element-plus'
import { cloneDeep } from 'lodash-es'
import { removePrivateParams } from '@qiyin/components/productPreview'
import to from 'await-to-js'
import { QuoteAPI } from '@/api/__generated__'
import { copy } from '@qiyin/utils'
import { useCreateInstance } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  prod: {
    type: Object,
    default: null
  }
})

const createInstance = useCreateInstance()

const open = defineModel({ default: false })
const emit = defineEmits(['close', 'save'])
const activeName = ref('product')
const placeAnOrder = ref('')
const textarea = ref('')

const close = () => {
  open.value = false
}
const init = () => {
  placeAnOrder.value = ''
  textarea.value = ''
  props.prod.own_attr.map((item, index) => {
    if (index == 0) {
      placeAnOrder.value += item.attr_name
    } else {
      placeAnOrder.value += '*' + item.attr_name
    }
  })
}
function removeCircularReferences(obj, seen = new Set()) {
  if (typeof obj !== 'object' || obj === null) return obj

  if (seen.has(obj)) {
    return '[Circular]'
  }
  seen.add(obj)

  for (let key in obj) {
    if (obj.hasOwnProperty(key)) {
      obj[key] = removeCircularReferences(obj[key], seen)
    }
  }

  seen.delete(obj)
  return obj
}
const save = async () => {
  formModel().loading = true
  let arr = textarea.value.split('\n')

  arr = arr.filter((i) => i != '')

  const str = arr.join('\n')

  const obj = removeCircularReferences(props.prod)

  const body = {
    quoteInfoDTOList: [],
    sizeInfoStr: str,
    product: {
      ...obj,
      split: true,
      cutSpace: '1.5',
      cutShortLayer: '15',
      cutLongLayer: '10'
    },

    userRole: null
  }

  const res = await Exrel.name(
    '/quote/quoteProductDiff',
    body,
    props.prod.prod_name
  )
}

async function quoteAndCopyPrice() {
  formModel().loading = true
  let arr = textarea.value.split('\n')

  arr = arr.filter((i) => i != '')

  const str = arr.join('\n')

  const obj = removeCircularReferences(props.prod)

  const body = {
    quoteInfoDTOList: [],
    sizeInfoStr: str,
    product: {
      ...obj,
      split: true,
      cutSpace: '1.5',
      cutShortLayer: '15',
      cutLongLayer: '10'
    },

    userRole: null
  }

  const [err, res] = await to(QuoteAPI.quoteProductBatch(body))
  if (!err) {
    createInstance((destroy) => {
      return (
        <qyDialog width="300px" title="报价结果" layout={false}>
          <div class="mb-4">确认复制报价结果吗</div>
          <ElButton
            onClick={() => {
              copy(res.data.map((i) => i.totalPrice).join('\n'))
              ElMessage.success('复制成功')
            }}
          >
            复制利润
          </ElButton>
          <ElButton
            onClick={() => {
              copy(res.data.map((i) => i.costPrice).join('\n'))
              ElMessage.success('复制成功')
            }}
          >
            复制成本
          </ElButton>
        </qyDialog>
      )
    })
  }
  formModel().loading = false
}
watch(
  () => formModel().quote,
  () => {
    if (formModel().quote) {
      ElMessage.success('导出成功')
      emit('close')
      formModel().quote = false
    }
  }
)
</script>
<style scoped>
.el-tab-pane {
  width: 100%;
}
</style>
