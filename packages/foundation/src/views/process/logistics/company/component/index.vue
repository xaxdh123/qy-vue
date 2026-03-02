<template>
  <div class="w-9/12 mx-auto">
    <h2>{{ title }}</h2>
    <div v-if="initLoading">
      <el-skeleton :rows="17" animated />
    </div>
    <div v-else>
      <div class="mt-10">
        <el-form
          ref="formRef"
          :label-width="120"
          :rules="rules"
          :model="form"
          label-position="right"
        >
          <div class="grid grid-cols-2 gap-x-20 gap-y-4 items-start">
            <el-form-item label="名称" prop="expressName">
              <el-input
                ref="formRefName"
                v-model="form.expressName"
                :disabled="isDetail"
                autofocus
                maxlength="28"
                show-word-limit
                placeholder="请输入名称"
              />
            </el-form-item>
            <el-form-item label="编码" prop="expressCode">
              <el-input
                v-model="form.expressCode"
                placeholder="输入名称后自动填充"
                readonly
                :disabled="isDetail || isEdit"
              >
                <template #prepend v-if="!isDetail && !isEdit">
                  {{ CODE_ENUM.LOGISTICS_COMPANY_CODE }}-
                </template>
              </el-input>
            </el-form-item>
            <el-form-item label="分类" prop="expressCateCode">
              <el-tree-select
                v-model="form.expressCateCode"
                class="w-full"
                :disabled="isDetail"
                :data="categories"
                placeholder="请选择分类"
                check-strictly
                :render-after-expand="false"
              />
            </el-form-item>
            <el-form-item label="排序" prop="sortNo">
              <el-input v-model="form.sortNo" :disabled="isDetail" />
            </el-form-item>
            <el-form-item label="负责人" prop="expressManager">
              <el-input v-model="form.expressManager" :disabled="isDetail" />
            </el-form-item>
            <el-form-item label="联系方式" prop="expressPhone">
              <el-input v-model="form.expressPhone" :disabled="isDetail" />
            </el-form-item>
            <el-form-item label="状态" prop="curStatus">
              <el-radio-group
                v-model="form.curStatus"
                :disabled="isDetail"
                style="margin: -4px 20px"
              >
                <el-radio :label="0" size="large"> 启用 </el-radio>
                <el-radio :label="-1" size="large"> 禁用 </el-radio>
              </el-radio-group>
            </el-form-item>
          </div>
        </el-form>
      </div>
      <div>
        <dot-table ref="tableRef" />
      </div>
    </div>

    <select-logistics-strategy
      v-if="selectStrategyDialog"
      :open="selectStrategyDialog"
      :default-codes="form.strategyRelList.map((i) => i.costStrategyCode)"
      @close="selectStrategyDialog = false"
      @add="handleSelectStrategy"
    />
  </div>
</template>

<script setup lang="jsx">
import { useCol, usePinyin, usePageTitle, useReload } from '@qiyin/hooks'
import { CODE_ENUM } from '@/utils/enum'
import { ROUTE_NAME_ENUM, SETUP_ENUM } from '@/utils/enum'
import { afterSubmit, useBottomBar } from '@/hooks'
import { ElButton, ElMessage } from 'element-plus'
import to from 'await-to-js'
import { LogisticsAPI } from '@api/index'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import dotTable from './table'
import selectLogisticsStrategy from '@/components/SelectLogisticsStrategy'

const useSubmit = afterSubmit()
const rules = reactive({
  expressName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  expressCode: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ],
  expressCateCode: [
    {
      required: true,
      message: '缺少分类',
      trigger: 'blur'
    }
  ],
  sortNo: [
    {
      required: true,
      message: '缺少排序',
      trigger: 'blur'
    }
  ],
  expressManager: [
    {
      required: true,
      message: '缺少负责人',
      trigger: 'blur'
    }
  ],
  expressPhone: [
    {
      required: true,
      message: '缺少联系方式',
      trigger: 'blur'
    }
  ],
  curStatus: [
    {
      required: true,
      message: '缺少状态',
      trigger: 'blur'
    }
  ],
})
const route = useRoute()
const router = useRouter()

const title = usePageTitle({
  [ROUTE_NAME_ENUM.LOGISTICS_COMPANY_EDIT_ROUTE]: '物流公司编辑',
  [ROUTE_NAME_ENUM.LOGISTICS_COMPANY_DETAIL_ROUTE]: '物流公司详情',
  [ROUTE_NAME_ENUM.LOGISTICS_COMPANY_APPEND_ROUTE]: '新增物流公司'
})

useReload('expressCode', init)

const form = reactive({
  expressCode: '',
  expressName: '',
  expressManager: '',
  expressPhone: '',
  expressCateCode: route.query.expressCateCode || '',
  curStatus: 0,
  sortNo: 0,
  isDel: 0,
  updateVersion: 0
})
const formRef = ref(null)
const categories = ref([])
const tableRef = ref(null)
const selectStrategyDialog = ref(false)
const initLoading = ref(true)
const detail = ref(null)
const isEdit = computed(
  () => route.name === ROUTE_NAME_ENUM.LOGISTICS_COMPANY_EDIT_ROUTE
)
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.LOGISTICS_COMPANY_DETAIL_ROUTE
)
provide('pageState', {
  isEdit,
  isDetail,
  detail
})

const firstLetter = usePinyin(toRef(form, 'expressName'))
watch(firstLetter, () => {
  if (!isEdit.value) {
    form.expressCode = firstLetter.value
    formRef.value?.validateField(['expressCode'])
  }
})

if (!isDetail.value) {
  useBottomBar(() => {
    return (
      <div>
        <ElButton type="primary" onClick={submit}>
          确认
        </ElButton>
      </div>
    )
  })
}

async function init() {
  const { data: categoryRes } = await LogisticsAPI.getExpressCategory()
  const tree = arrayToTree(categoryRes, 'cateExpressCode')
  addPropertyToTree(tree, 'cateName', 'cateExpressCode')
  categories.value = tree

  if (isEdit.value || isDetail.value) {
    const code = route.query.expressCode
    if (!code) return ElMessage.error('无该物流公司信息')
    const [err, res] = await to(
      LogisticsAPI.getExpressDetails({
        code
      })
    )
    if (!err) {
      detail.value = res.data
      for (const prop in form) {
        form[prop] = res.data[prop]
      }
      initLoading.value = false
    }
  } else {
    initLoading.value = false
  }
}

async function submit() {
  const valid = await formRef.value?.validate()
  if(!valid) return
  const tableData = tableRef.value.getData()
  if(!tableData.length) return ElMessage.error('请先添加网点')
  if (!isEdit.value) {
    const [err, res] = await to(
      LogisticsAPI.saveExpress({
        ...form,
        expressCode: `${CODE_ENUM.LOGISTICS_COMPANY_CODE}-${form.expressCode}`,
        networkDotVoList: tableData.map((i) => ({
          ...i,
          strategyRel: i.costStrategy
        }))
      })
    )
    if (!err) {
      ElMessage.success('添加成功')
      useSubmit({to:ROUTE_NAME_ENUM.LOGISTICS_COMPANY_ROUTE})
      // router.push({ name: ROUTE_NAME_ENUM.LOGISTICS_COMPANY_ROUTE })
    }
  } else {
    const [err, res] = await to(
      LogisticsAPI.updateExpress({
        ...form,
        expressCode: form.expressCode,
        networkDotVoList: tableData.map((i) => ({
          ...i,
          strategyRel: i.costStrategy
        }))
      })
    )
    if (!err) {
      ElMessage.success('修改成功')
      useSubmit({to:ROUTE_NAME_ENUM.LOGISTICS_COMPANY_ROUTE})
      // router.push({ name: ROUTE_NAME_ENUM.LOGISTICS_COMPANY_ROUTE })
    }
  }
}

function handleSelectStrategy(strategies) {
  selectStrategyDialog.value = false
  form.strategyRelList = strategies
}

init()
</script>
<style></style>
