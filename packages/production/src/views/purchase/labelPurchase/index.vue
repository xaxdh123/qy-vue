<template>
  <div
    v-if="!data"
    class="flex items-center justify-center h-[60vh] w-[50vw] mx-auto"
  >
    <el-input v-model="fileName" @keydown.enter="getParameters"></el-input>
    <el-button :loading type="primary" class="ml-2" @click="getParameters"
      >获取文件</el-button
    >
  </div>
  <div v-else-if="!loading">
    <div class="flex items-center justify-between mb-4">
      <h2>创建生产信息</h2>
      <div>
        <span>记到到文件数量：{{ fileCount }}</span>
      </div>
    </div>

    <el-form
      ref="formRef"
      label-position="top"
      :model="form"
      label-width="100px"
      class="mb-5 grid grid-cols-2 gap-x-4"
    >
      <el-form-item label="货品分类" required class="">
        <el-select
          v-model="form.classifyId"
          placeholder="请选择货品分类"
          class="w-48"
        >
          <el-option
            v-for="i in Object.entries(view['货品分类'][0])"
            :key="i[1]"
            :label="i[0]"
            :value="i[1]"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="生产工序">
        <el-select
          v-model="form.pomId"
          placeholder="请选择加急程度"
          class="w-48"
        >
          <el-option label="拼版切割加工工序" :value="103" />
        </el-select>
      </el-form-item>
      <el-form-item label="生产工单号" required>
        <el-input v-model="form.code" placeholder="请输入生产工单号" />
      </el-form-item>

      <el-form-item label="生产工单名称" required>
        <el-input v-model="form.name" placeholder="请输入生产工单名称" />
      </el-form-item>

      <el-form-item label="文件夹名称" required>
        <div class="flex w-full">
          <el-select
            v-model="form.dir"
            placeholder="请选择文件类名称"
            class="w-full"
          >
            <el-option
              v-for="i in view['文件夹名称']"
              :key="i"
              :label="i"
              :value="i"
            />
          </el-select>
          <el-button
            type="primary"
            disabled
            class="ml-2"
            @click="getFileInfo"
            :loading="getFileInfoLoading"
            >获取订单信息</el-button
          >
        </div>
      </el-form-item>
      <div class="flex space-x-6">
        <el-form-item label="生产数量" required>
          <el-input-number v-model="form.num" :min="1" />
        </el-form-item>

        <el-form-item label="耗损数量" required>
          <el-input-number v-model="form.lossNum" :min="1" />
        </el-form-item>

        <el-form-item label="加急程度">
          <el-select
            v-model="form.urgentWeight"
            placeholder="请选择加急程度"
            class="w-48"
          >
            <el-option
              v-for="i in Object.entries(view['加急类型'][0])"
              :key="i[1]"
              :label="i[0]"
              :value="+i[1]"
            />
          </el-select>
        </el-form-item>
      </div>

      <el-form-item label="" class="col-span-2">
        <div class="flex flex-wrap gap-3 mb-3">
          <el-checkbox-group v-model="form.checkPomLineIds">
            <el-checkbox
              v-for="i in Object.entries(view['拼版切割加工工序'][0])"
              :label="i[0]"
              :value="+i[1]"
            ></el-checkbox>
          </el-checkbox-group>
        </div>
      </el-form-item>

      <el-form-item label="后道备注" class="col-span-2">
        <el-input v-model="form.remark" placeholder="请输入后道备注" />
      </el-form-item>
    </el-form>

    <div class="material-section mb-5">
      <div class="flex items-center justify-between mb-3">
        <h3>生产材料</h3>
        <div class="flex">
          <el-input v-model="searchSku"></el-input>
          <el-button
            type="primary"
            class="ml-3"
            @click="selectMaterial"
            :loading="getMaterialLoading"
            >获取原材料</el-button
          >
        </div>
      </div>

      <el-table
        ref="materialTableRef"
        :data="data.workLines"
        row-key="skuId"
        border
        @selection-change="handleSelectionChange"
      >
        <cols />
      </el-table>
    </div>

    <!-- 材料选择对话框 -->
    <qy-dialog
      v-model="materialDialogVisible"
      title="选择材料"
      width="800px"
      destroy-on-close
    >
      <!-- <MaterialSelector @select="handleMaterialSelected" /> -->
    </qy-dialog>
  </div>
</template>

<script setup lang="jsx">
import { ref, reactive, onMounted } from 'vue'
import {
  ElButton,
  ElInputNumber,
  ElMessage,
  ElMessageBox,
  ElTable
} from 'element-plus'
import { useRouter } from 'vue-router'
import to from 'await-to-js'
import { ArrangeAPI, RequestAPI, TypesettingNewAPI } from '@/api/__generated__'
import { useBottomBar, useCol, useCreateInstance } from '@/hooks'
import QyDialog from '@qiyin/components/qyDialog'
import { omit } from 'lodash-es'
import afterSubmit from '@/hooks/afterSubmit'
// 路由
const router = useRouter()
const createInstance = useCreateInstance()

// 加载状态
const loading = ref(false)
const fileCount = ref(6)
const materialDialogVisible = ref(false)
const materialTableRef = ref()
const selectedMaterials = ref([])
const fileName = ref('')
const data = ref(null)
const view = ref(null)
const searchSku = ref('')
// 表单数据
const formRef = ref()
const form = reactive({
  classifyId: '',
  code: '',
  dir: '',
  lossNum: '',
  name: '',
  num: '',
  orderInfos: [],
  urgentWeight: '',
  pomId: 103,
  checkPomLineIds: [],
  workLines: [],
  remark: ''
})
const fileInfo = ref(null)

const getMaterialLoading = ref(false)
const getFileInfoLoading = ref(false)
const submitLoading = ref(false)
const useSubmit = afterSubmit()

useBottomBar(() =>
  data.value && !loading.value ? (
    <div class="">
      <ElButton
        loading={submitLoading.value}
        type="primary"
        onClick={() => saveAndCreate()}
      >
        保存并创建
      </ElButton>
    </div>
  ) : null
)

async function getParameters() {
  let err, res
  loading.value = true
  ;[err, res] = await to(
    TypesettingNewAPI.getDsTypesetParameter({
      fileName: fileName.value
    })
  )
  if (!err) {
    data.value = res.data
    for (const prop in form) {
      form[prop] = res.data[prop] ?? ''
    }
  }
  ;[err, res] = await to(TypesettingNewAPI.getDsTypesetView())
  if (!err) {
    view.value = res.data.data
  }
  loading.value = false
}

const { cols, rawCols } = useCol([
  {
    label: '货品SPU编码',
    prop: 'sku.productOuterId'
  },
  {
    label: '货品名称',
    prop: 'sku.title'
  },
  {
    label: '货品SKU编码',
    prop: 'sku.outerId'
  },
  {
    label: '规格名称',
    prop: 'sku.standards'
  },
  {
    label: '定制属性',
    prop: 'sku.props',
    render(h, { row }) {
      return (
        <span>
          {Object.entries(row.props?.spuCustomProp ?? {})
            .map((i) => `${i[0]}:${i[1]}`)
            .join(',')}
        </span>
      )
    }
  },
  {
    label: '数量',
    prop: 'num',
    render(h, { row }) {
      return (
        <ElInputNumber v-model={row.num} min={1} size="small"></ElInputNumber>
      )
    }
  },
  {
    label: '操作',
    type: 'menu-horizontal',
    menus: [
      {
        label: '删除',
        type: 'danger',
        function({ row }) {
          removeSingleMaterial(row)
        }
      }
    ]
  }
])

watch(
  () => form.dir,
  async () => {
    getFileInfoLoading.value = true
    await getFileInfo()
    getFileInfoLoading.value = false
  },
  { immediate: true }
)

const { cols: selectMaterialCols } = useCol([
  { type: 'selection' },
  ...rawCols.filter((i) => i.prop !== 'num' && i.label !== '操作')
])

// 方法
async function getFileInfo() {
  if (!form.dir || !form.code) {
    return
  }
  const [err, res] = await to(
    RequestAPI.get252File({
      dir: form.dir,
      code: form.code
    })
  )
  if (!err) {
    fileInfo.value = res.data
  }
}

async function selectMaterial() {
  if (!searchSku.value) return ElMessage.error('请输入sku')
  getMaterialLoading.value = true
  const [err, res] = await to(
    RequestAPI.getT3Sku({
      sku: searchSku.value
    })
  )
  if (!err) {
    const tableRef = ref()
    createInstance((destroy) => {
      return (
        <QyDialog
          title="选择原材料"
          onCancel={() => destroy()}
          onConfirm={() => {
            const selection = tableRef.value.getSelectionRows()
            if (!selection.length) return ElMessage.error('请选中数据')
            console.log(selection)
            data.value.workLines.push(
              ...selection.map((i) => ({
                num: form.num,
                props: {
                  spuCustomProp: {}
                },
                sku: i.sku,
                skuId: i.sku.id
              }))
            )
            setTimeout(() => {
              destroy()
            })
          }}
        >
          <ElTable
            border
            data={res.data.map((i) => ({
              sku: i
            }))}
            ref={(el) => (tableRef.value = el)}
          >
            <selectMaterialCols />
          </ElTable>
        </QyDialog>
      )
    })
  }
  getMaterialLoading.value = false
}

function handleMaterialSelected(material) {
  materials.value.push({
    ...material,
    quantity: 1
  })
  materialDialogVisible.value = false
}

function handleSelectionChange(selection) {
  selectedMaterials.value = selection
}

function removeMaterial() {
  if (selectedMaterials.value.length === 0) {
    ElMessage.warning('请先选择要移除的材料')
    return
  }

  const selectedIds = selectedMaterials.value.map((item) => item.materialCode)
  materials.value = materials.value.filter(
    (item) => !selectedIds.includes(item.materialCode)
  )
  selectedMaterials.value = []
}

function removeSingleMaterial(row) {
  const index = data.value.workLines.findIndex(
    (item) => item.skuId === row.skuId
  )
  if (index !== -1) {
    data.value.workLines.splice(index, 1)
  }
}

async function saveAndCreate() {
  if (!data.value.workLines.length || data.value.workLines.length > 1)
    return ElMessage.error('生产材料只能有一个')
  submitLoading.value = true
  const [err, res] = await to(
    TypesettingNewAPI.createT3Produce({
      ...form,
      workLines: [omit(form.workLines[0], 'sku')],
      orderInfos: fileInfo.value.orderInfos
    })
  )
  if (!err) {
    ElMessage.success('操作成功')
    useSubmit({ to: 'Index' })
  }
  submitLoading.value = false
}

onMounted(() => {
  // 生成默认生产单号
  form.productionOrderNo = '20250425-2032'
  form.productionOrderName =
    '20250425-2032-PP合成纸不干胶-[模切覆膜]-510X240-安敬500张-扣转100张'
})
</script>

<style scoped>
.material-section {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 16px;
}
</style>
