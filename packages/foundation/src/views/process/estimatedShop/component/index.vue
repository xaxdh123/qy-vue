<template>
  <div class="w-9/12 mx-auto" v-loading="initLoading">
    <router-link
      :to="{ name: ROUTE_NAME_ENUM.ESTIMATED_SHOP_ROUTE }"
      class="my-4 inline-flex items-center hover:text-blue-500 transition-colors"
    >
      <el-icon :size="24" class="mr-2">
        <Back />
      </el-icon>
      <h2 class="my-0">
        {{ title }}
      </h2>
    </router-link>
    <div class="mt-8">
      <el-form
        ref="formRef"
        :label-width="150"
        :rules="rules"
        :model="form"
        label-position="right"
      >
        <div class="grid grid-cols-2 gap-x-20 items-start">
          <el-form-item label="策略名称" prop="deliveryTimeStrategyName">
            <el-input
              ref="formRefName"
              v-model="form.deliveryTimeStrategyName"
              autofocus
              :disabled="isDetail"
              maxlength="28"
              show-word-limit
              placeholder="请输入策略名称"
            />
          </el-form-item>
          <el-form-item label="策略编码" prop="deliveryTimeStrategyCode">
            <el-input
              v-model="form.deliveryTimeStrategyCode"
              placeholder="请输入策略编码"
              maxlength="28"
              :disabled="isDetail || isEdit"
              show-word-limit
            >
              <template #prepend> {{ CODE_ENUM.DELIVERY_CODE }} - </template>
            </el-input>
          </el-form-item>
          <el-form-item label="策略分类" prop="deliveryTimeStrategyCateCode">
            <el-tree-select
              v-model="form.deliveryTimeStrategyCateCode"
              class="w-full"
              :disabled="isDetail"
              :data="categories"
              placeholder="请选择策略分类"
              check-strictly
              :render-after-expand="false"
            />
          </el-form-item>
          <el-form-item label="策略类型" prop="deliveryTimeStrategyType">
            <el-select
              v-model="form.deliveryTimeStrategyType"
              class="w-full"
              :disabled="isDetail"
              clearable
              @change="handleStrategyTypeChange"
            >
              <el-option
                v-for="item in deliveryTimeStrategyTypeList"
                :key="item.arrangeTypeCode"
                :label="item.arrangeTypeName"
                :value="item.arrangeTypeCode"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="订单预处理时间(h)" prop="orderBeforeHours">
            <el-input
              :model-value="form.orderBeforeHours"
              :disabled="isDetail"
              @input="
                (value) => {
                  // 只允许输入非负整数
                  const numValue = value.replace(/[^\d]/g, '')
                  form.orderBeforeHours =
                    numValue === '' ? 0 : parseInt(numValue, 10)
                }
              "
              class="w-full"
            />
          </el-form-item>
          <el-form-item label="订单后处理时间(h)" prop="orderAfterHours">
            <el-input
              :model-value="form.orderAfterHours"
              :disabled="isDetail"
              @input="
                (value) => {
                  // 只允许输入非负整数
                  const numValue = value.replace(/[^\d]/g, '')
                  form.orderAfterHours =
                    numValue === '' ? 0 : parseInt(numValue, 10)
                }
              "
              class="w-full"
            />
          </el-form-item>
          <el-form-item label="截单时间" prop="cutOffTime">
            <el-time-picker
              v-model="form.cutOffTime"
              class="w-full"
              :disabled="isDetail"
              placeholder="请选择截单时间"
              format="HH:mm:ss"
              value-format="HH:mm:ss"
            />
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
          <el-form-item label="排序" prop="sortNo">
            <el-input
              :model-value="form.sortNo"
              :disabled="isDetail"
              @input="
                (value) => {
                  // 只允许输入非负整数
                  const numValue = value.replace(/[^\d]/g, '')
                  form.sortNo = numValue === '' ? 0 : parseInt(numValue, 10)
                }
              "
              class="w-full"
            />
          </el-form-item>
          <el-form-item label="备注" prop="remark">
            <el-input
              v-model="form.remark"
              :disabled="isDetail"
              :rows="4"
              type="textarea"
              maxlength="100"
              show-word-limit
              placeholder="请输入备注，可不填"
            />
          </el-form-item>
        </div>
      </el-form>
    </div>
    <div>
      <div class="flex justify-between items-center">
        <h3>产品材质列表</h3>
        <div>
          <el-button @click="selectSku" type="primary" :disabled="isDetail"
            >添加材质</el-button
          >
          <el-button
            @click="deleteSku(null)"
            type="danger"
            :disabled="!productSkuSelect.length || isDetail"
          >
            批量删除
          </el-button>
        </div>
      </div>
      <qy-table
        ref="productSkuTableRef"
        v-compute.target
        v-loading="productLoading"
        row-key="finishedProductCode"
        :data="productSkuList"
        @selection-change="handleProductSkuSelect"
        border
      >
        <productSkuCols />
      </qy-table>
    </div>

    <div class="my-4">
      <div class="flex justify-between items-center">
        <h3>工艺/材质规则列表</h3>
        <div ref="craftEditBtn">
          <!-- <el-button
            @click="toggleCraftEdit"
            :type="isCraftEditing ? 'success' : 'primary'"
            :disabled="isDetail || !craftList.length"
          >
            {{ isCraftEditing ? '完成编辑' : '编辑表格' }}
          </el-button> -->
          <el-button
            class="addCraftBtn"
            @click="addCraft(null)"
            type="primary"
            :disabled="isDetail"
          >
            添加工艺
          </el-button>
          <el-button
            class="addCraftBtn"
            @click="addSku(null)"
            type="primary"
            :disabled="isDetail"
          >
            添加材质
          </el-button>
          <el-button
            @click="copyCraft(craftList)"
            type="primary"
            :disabled="
              isDetail || isCraftEditing || craftEditingRowIndex !== -1
            "
          >
            批量复制
          </el-button>
          <el-button
            @click="pasteCraft"
            type="primary"
            :disabled="
              isDetail || isCraftEditing || craftEditingRowIndex !== -1
            "
          >
            批量粘贴
          </el-button>
          <el-button
            @click="deleteCraft(null)"
            type="danger"
            :disabled="isDetail || !craftSelect.length"
          >
            批量删除
          </el-button>
        </div>
      </div>
      <qy-table
        ref="craftTableRef"
        v-compute.target
        v-loading="craftLoading"
        row-key="effectCraftCode"
        :data="craftList"
        @selection-change="handleCraftSelect"
        border
      >
        <craftCols />
      </qy-table>
    </div>
  </div>

  <ProductAndSkuSelect
    v-if="dialogOpen.formProduct"
    :open="dialogOpen.formProduct"
    @close="dialogOpen.formProduct = false"
    :editForm="editSkuDetail"
    :selectList="productSkuList"
    @add-attribute="handleAddAttributes"
  />

  <CraftSelect
    v-if="dialogOpen.craft"
    :open="dialogOpen.craft"
    @close="dialogOpen.craft = false"
    :defaultCodes="editCraftDetail"
    @add-attribute="handleAddAttributes2"
  />

  <SkuSelect
    v-if="dialogOpen.sku"
    :open="dialogOpen.sku"
    @close="dialogOpen.sku = false"
    :skuArr="editCraftDetail2"
    @add-attribute="handleAddAttributes3"
  />

  <el-dialog v-model="pasteDataDialog" title="粘贴数据">
    <div>
      <el-input type="textarea" v-model="pasteData" :rows="8"> </el-input>
      <div class="mt-2 text-right">
        <el-button @click="pasteDataDialog = false">取消</el-button>
        <el-button type="primary" @click="setData(pasteData)">确认</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="jsx">
import { ROUTE_NAME_ENUM, CODE_ENUM } from '@/utils/enum'
import { useCol, usePinyin, usePageTitle, useReload } from '@qiyin/hooks'
import to from 'await-to-js'
import { afterSubmit, useBottomBar } from '@/hooks'
import { ElButton, ElMessage, ElTag, ElMessageBox } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import { TemplateAPI, DeliveryAPI } from '@/api/__generated__'
import {
  arrayToTree,
  addPropertyToTree,
  noPrefixCode
} from '@/utils/dataProcess'
import ProductAndSkuSelect from './ProductAndSkuSelect.vue'
import { useClipboard } from '@vueuse/core'
import CraftSelect from './CraftSelect.vue'
import SkuSelect from './SkuSelect.vue'
import { nextTick } from 'vue'

const { copy } = useClipboard()
const initLoading = ref(false)
const productLoading = ref(false)
const craftLoading = ref(false)
const useSubmit = afterSubmit()
const route = useRoute()
const router = useRouter()
const craftList = ref([])
const editSkuDetail = ref({})
const editCraftDetail = ref([])
const editCraftDetail2 = ref([])
const productSkuTableRef = ref(null)
const craftTableRef = ref(null)
const craftEditBtn = ref(null)
const pasteData = ref(null)
const pasteDataDialog = ref(false)
const craftListSnapshot = ref([])
const isEdit = computed(
  () => route.name === ROUTE_NAME_ENUM.ESTIMATED_SHOP_EDIT_ROUTE
)
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.ESTIMATED_SHOP_DETAIL_ROUTE
)

const isAppend = computed(
  () => route.name === ROUTE_NAME_ENUM.ESTIMATED_SHOP_APPEND_ROUTE
)

// 添加工艺表格编辑状态相关变量
const isCraftEditing = ref(false)
const craftEditingRowIndex = ref(-1)
const craftSelect = ref([])

const dialogOpen = reactive({
  formProduct: false,
  craft: false,
  sku: false
})

const deliveryTimeStrategyTypeList = ref([])

const title = usePageTitle({
  [ROUTE_NAME_ENUM.ESTIMATED_SHOP_EDIT_ROUTE]: '预估发货编辑',
  [ROUTE_NAME_ENUM.ESTIMATED_SHOP_DETAIL_ROUTE]: '预计发货详情',
  [ROUTE_NAME_ENUM.ESTIMATED_SHOP_APPEND_ROUTE]: '新增预计发货'
})

const formRef = ref(null)
const formRefName = ref(null)
const categories = ref([])
const productSkuList = ref([])
const productSkuSelect = ref([])
const form = reactive({
  deliveryTimeStrategyName: null,
  deliveryTimeStrategyCode: null,
  deliveryTimeStrategyCateCode: null,
  orderBeforeHours: 0,
  orderAfterHours: 0,
  deliveryTimeStrategyTypeName: null,
  deliveryTimeStrategyType: null,
  cutOffTime: '00:00:00',
  remark: null,
  sortNo: 1,
  curStatus: 0,
  isDel: 0
})
const getValueList = ref([
  {
    label: '合并取值',
    value: 'TYPE-COMB'
  }
])

const rules = reactive({
  deliveryTimeStrategyName: [
    {
      required: true,
      message: '请输入策略名称',
      trigger: 'blur'
    }
  ],
  deliveryTimeStrategyCode: [
    {
      required: true,
      message: '请输入策略编码',
      trigger: 'blur'
    }
  ],
  deliveryTimeStrategyCateCode: [
    {
      required: true,
      message: '请选择策略分类',
      trigger: 'change'
    }
  ],
  deliveryTimeStrategyType: [
    {
      required: true,
      message: '请输入策略类型',
      trigger: 'blur'
    }
  ],
  cutOffTime: [
    {
      required: true,
      message: '请选择截单时间',
      trigger: 'change'
    }
  ],
  orderBeforeHours: [
    {
      required: true,
      message: '请输入订单预处理时间',
      trigger: 'blur'
    }
  ],
  orderAfterHours: [
    {
      required: true,
      message: '请输入订单后处理时间',
      trigger: 'blur'
    }
  ],
  sortNo: [
    {
      required: true,
      message: '请输入排序号',
      trigger: 'blur'
    }
  ],
  curStatus: [
    {
      required: true,
      message: '请选择状态',
      trigger: 'change'
    }
  ],
  remark: [
    {
      message: '请输入备注',
      trigger: 'blur'
    }
  ]
})

const firstLetter = usePinyin(toRef(form, 'deliveryTimeStrategyName'))
watch(firstLetter, () => {
  if (isEdit.value || isAppend.value) {
    form.deliveryTimeStrategyCode = firstLetter.value
    formRef.value?.validateField(['deliveryTimeStrategyCode'])
  }
})

useReload('deliveryTimeStrategyCode', init)

if (!isDetail.value) {
  useBottomBar(
    () => {
      return (
        <div>
          <ElButton class={'submitBtn'} type="primary" onClick={submit}>
            提交
          </ElButton>
        </div>
      )
    },
    { id: 'EstimatedShopForm' }
  )
}

async function submit() {
  if (isCraftEditing.value || craftEditingRowIndex.value !== -1) {
    ElMessage.warning('工艺/材质规则列表未保存')
    return
  }
  const isValid = await formRef.value.validate()
  if (!isValid) return

  // 确保 deliveryTimeStrategyCode 包含前缀
  const formWithPrefix = { ...form }
  if (
    formWithPrefix.deliveryTimeStrategyCode &&
    !formWithPrefix.deliveryTimeStrategyCode.startsWith(
      CODE_ENUM.DELIVERY_CODE + '-'
    )
  ) {
    formWithPrefix.deliveryTimeStrategyCode = `${CODE_ENUM.DELIVERY_CODE}-${formWithPrefix.deliveryTimeStrategyCode}`
  }

  // 处理截单时间，拼接当天日期
  if (formWithPrefix.cutOffTime) {
    const today = new Date().toISOString().split('T')[0] // 获取当前日期 YYYY-MM-DD
    // 确保即使没有选择时间也有默认值
    const timePart = formWithPrefix.cutOffTime || '00:00:00'
    formWithPrefix.cutOffTime = `${today} ${timePart}`
  } else {
    // 如果没有设置截单时间，使用默认值
    const today = new Date().toISOString().split('T')[0]
    formWithPrefix.cutOffTime = `${today} 00:00:00`
  }

  const isCopy = route.query.copy

  // 过滤掉既没有工艺也没有材质的记录
  const filteredCraftList = craftList.value.filter((item) => {
    return (
      (item.craftList && item.craftList.length > 0) ||
      (item.skuList && item.skuList.length > 0)
    )
  })

  const strategyCraftList = filteredCraftList.map((item) => {
    return {
      id: isCopy ? null : (item.id ?? null),
      deliveryTimeStrategyId: isCopy
        ? null
        : (form.deliveryTimeStrategyId ?? null),
      startPrintNum: item.startPrintNum ?? 0,
      endPrintNum: item.endPrintNum ?? 0,
      valueType: item.valueType ?? null,
      sortNo: item.sortNo ?? 0,
      craftCode:
        item.craftList?.map((craft) => craft.craftCode).join(',') ?? null,
      craftName:
        item.craftList?.map((craft) => craft.craftName).join(',') ?? null,
      skuCode: item.skuList?.map((sku) => sku.skuCode).join(',') ?? null,
      skuName: item.skuList?.map((sku) => sku.skuName).join(',') ?? null,
      spuList:
        (item.skuList &&
          (() => {
            const uniqueSpus = []

            item.skuList.map((sku) => {
              if (
                !uniqueSpus.find(
                  (item) =>
                    item.originMaterialSpuCode ===
                    sku.spuList.originMaterialSpuCode
                )
              ) {
                uniqueSpus.push(sku.spuList)
              }
            })
            return uniqueSpus
          })()) ||
        null,
      useHours: item.useHours ?? 0
    }
  })

  const strategySkuRelList = productSkuList.value.flatMap((item) => {
    const materials = item.selectedMaterials || []

    // 如果 selectedMaterials 是空数组，生成一个空记录
    if (materials.length === 0) {
      return [
        {
          id: null,
          deliveryTimeStrategyId: isCopy
            ? null
            : (form.deliveryTimeStrategyId ?? null),
          productCode: item.finishedProductCode,
          productName: item.finishedProductName,
          skuCode: null,
          skuName: null
        }
      ]
    }

    // 否则，正常映射每个材料
    return materials.map((material) => ({
      id: null,
      deliveryTimeStrategyId: form.deliveryTimeStrategyId ?? null,
      productCode: item.finishedProductCode,
      productName: item.finishedProductName,
      skuCode: material.attrValueDevelop,
      skuName: material.attrValueDisplay
    }))
  })
  const body = {
    ...formWithPrefix,
    deliveryTimeStrategyId: isCopy ? null : form.deliveryTimeStrategyId,
    strategyCraftList: strategyCraftList,
    strategySkuRelList: strategySkuRelList
  }

  const run = isEdit.value
    ? DeliveryAPI.updateStrategy
    : DeliveryAPI.saveStrategy

  const [err, res] = await to(run(body))
  if (!err) {
    useSubmit({
      to: 'EstimatedShop',
      params: {
        refresh: 1
      }
    })
    ElMessage.success(`${isEdit.value ? '编辑' : '新增'}成功`)
  }
}

async function getTemplate() {
  const [err, res] = await to(TemplateAPI.getAllTypeList())
  if (!err) {
    // console.log(res)
    deliveryTimeStrategyTypeList.value = res.data
  }
}

async function getCategory() {
  const [err, res] = await to(DeliveryAPI.formCategoryList())
  if (!err) {
    const tree = arrayToTree(res.data, 'cateDeliveryTimeCode')
    addPropertyToTree(tree, 'cateName', 'cateDeliveryTimeCode')
    categories.value = tree
  }
}

async function getDetail() {
  initLoading.value = true
  if (!isAppend.value) {
    const code = route.query.deliveryTimeStrategyCode
    const [err, res] = await to(
      DeliveryAPI.getStrategyDetail({
        strategyId: code
      })
    )
    if (!err) {
      Object.assign(form, res.data)

      // 处理截单时间，只保留时间部分用于回显
      if (
        form.cutOffTime &&
        typeof form.cutOffTime === 'string' &&
        form.cutOffTime.includes(' ')
      ) {
        const timePart = form.cutOffTime.split(' ')[1]
        form.cutOffTime = timePart
      } else {
        // 如果没有有效的时间部分，设置默认值
        form.cutOffTime = '00:00:00'
      }

      // 🔁 反向转换：扁平列表 → 分组结构
      const groupedMap = new Map()
      for (const item of res.data.strategySkuRelList || []) {
        const key = item.productCode
        if (!groupedMap.has(key)) {
          // 初始化父项结构（保留所有非 material 字段）
          const { skuCode, skuName, ...rest } = item
          groupedMap.set(key, {
            ...rest, // 包含 o1, id, deliveryTimeStrategyId 等
            finishedProductCode: item.productCode,
            finishedProductName: item.productName,
            selectedMaterials: [] // 初始化材料数组
          })
        }

        // 将当前 material 推入对应分组
        groupedMap.get(key).selectedMaterials.push({
          attrValueDevelop: item.skuCode,
          attrValueDisplay: item.skuName
        })
      }

      productSkuList.value = Array.from(groupedMap.values())

      craftList.value = (res.data.strategyCraftList || []).map((item) => {
        // 拆分字符串为数组
        const craftCodes = (item.craftCode || '').split(',').filter(Boolean)
        const craftNames = (item.craftName || '').split(',').filter(Boolean)

        // 拆分材质字符串为数组
        const skuCodes = (item.skuCode || '').split(',').filter(Boolean)
        const skuNames = (item.skuName || '').split(',').filter(Boolean)

        // 对齐长度（防止因数据异常导致错位）
        const maxLength = Math.max(craftCodes.length, craftNames.length)
        const craftList = []
        for (let i = 0; i < maxLength; i++) {
          craftList.push({
            craftCode: craftCodes[i] || '',
            craftName: craftNames[i] || ''
          })
        }

        // 处理材质列表
        const skuList = []
        if (skuCodes.length > 0 && skuNames.length > 0) {
          // 对齐长度（防止因数据异常导致错位）
          const maxLength = Math.max(skuCodes.length, skuNames.length)
          for (let i = 0; i < maxLength; i++) {
            skuList.push({
              skuCode: skuCodes[i] || '',
              skuName: skuNames[i] || ''
            })
          }
        }
        // 关联 spuList 和 skuList
        if (item.spuList && Array.isArray(item.spuList) && skuList.length > 0) {
          // 为每个 skuList 项找到匹配的 spuList 项
          skuList.forEach((skuItem) => {
            // 在 spuList 中查找包含此 skuCode 的 SPU
            const matchedSpu = item.spuList.find(
              (spu) =>
                spu.selectSkus &&
                Array.isArray(spu.selectSkus) &&
                spu.selectSkus.some(
                  (selectSku) =>
                    selectSku.originMaterialSkuCode === skuItem.skuCode
                )
            )

            // 如果找到了匹配的 SPU，则关联它
            if (matchedSpu) {
              skuItem.spuList = matchedSpu
              skuItem.spuCode = matchedSpu.originMaterialSpuCode
              skuItem.spuName = matchedSpu.materialSpuName
            }
          })
        }

        // 返回还原后的 item
        return {
          id: item.id ?? null,
          deliveryTimeStrategyId: item.deliveryTimeStrategyId ?? null,
          startPrintNum: item.startPrintNum ?? 0,
          endPrintNum: item.endPrintNum ?? 0,
          valueType: item.valueType ?? null,
          useHours: item.useHours ?? 0,
          sortNo: item.sortNo ?? 0,
          craftList,
          skuList
        }
      })
    }
  } else {
    const isCopy = route.query.copy
    if (isCopy) {
      const code = route.query.deliveryTimeStrategyCode
      const [err, res] = await to(
        DeliveryAPI.getStrategyDetail({
          strategyId: code
        })
      )
      if (!err) {
        Object.assign(form, res.data)

        // 处理截单时间，只保留时间部分用于回显
        if (
          form.cutOffTime &&
          typeof form.cutOffTime === 'string' &&
          form.cutOffTime.includes(' ')
        ) {
          const timePart = form.cutOffTime.split(' ')[1]
          form.cutOffTime = timePart
        } else {
          // 如果没有有效的时间部分，设置默认值
          form.cutOffTime = '00:00:00'
        }

        // 🔁 反向转换：扁平列表 → 分组结构
        const groupedMap = new Map()
        for (const item of res.data.strategySkuRelList || []) {
          const key = item.productCode
          if (!groupedMap.has(key)) {
            // 初始化父项结构（保留所有非 material 字段）
            const { skuCode, skuName, ...rest } = item
            groupedMap.set(key, {
              ...rest, // 包含 o1, id, deliveryTimeStrategyId 等
              finishedProductCode: item.productCode,
              finishedProductName: item.productName,
              selectedMaterials: [] // 初始化材料数组
            })
          }

          // 将当前 material 推入对应分组
          groupedMap.get(key).selectedMaterials.push({
            attrValueDevelop: item.skuCode,
            attrValueDisplay: item.skuName
          })
        }

        productSkuList.value = Array.from(groupedMap.values())

        craftList.value = (res.data.strategyCraftList || []).map((item) => {
          // 拆分字符串为数组
          const craftCodes = (item.craftCode || '').split(',').filter(Boolean)
          const craftNames = (item.craftName || '').split(',').filter(Boolean)

          // 拆分材质字符串为数组
          const skuCodes = (item.skuCode || '').split(',').filter(Boolean)
          const skuNames = (item.skuName || '').split(',').filter(Boolean)

          // 对齐长度（防止因数据异常导致错位）
          const maxLength = Math.max(craftCodes.length, craftNames.length)
          const craftList = []
          for (let i = 0; i < maxLength; i++) {
            craftList.push({
              craftCode: craftCodes[i] || '',
              craftName: craftNames[i] || ''
            })
          }

          // 处理材质列表
          const skuList = []
          if (skuCodes.length > 0 && skuNames.length > 0) {
            // 对齐长度（防止因数据异常导致错位）
            const maxLength = Math.max(skuCodes.length, skuNames.length)
            for (let i = 0; i < maxLength; i++) {
              skuList.push({
                skuCode: skuCodes[i] || '',
                skuName: skuNames[i] || ''
              })
            }
          }
          // 关联 spuList 和 skuList
          if (
            item.spuList &&
            Array.isArray(item.spuList) &&
            skuList.length > 0
          ) {
            // 为每个 skuList 项找到匹配的 spuList 项
            skuList.forEach((skuItem) => {
              // 在 spuList 中查找包含此 skuCode 的 SPU
              const matchedSpu = item.spuList.find(
                (spu) =>
                  spu.selectSkus &&
                  Array.isArray(spu.selectSkus) &&
                  spu.selectSkus.some(
                    (selectSku) =>
                      selectSku.originMaterialSkuCode === skuItem.skuCode
                  )
              )

              // 如果找到了匹配的 SPU，则关联它
              if (matchedSpu) {
                skuItem.spuList = matchedSpu
                skuItem.spuCode = matchedSpu.originMaterialSpuCode
                skuItem.spuName = matchedSpu.materialSpuName
              }
            })
          }

          // 返回还原后的 item
          return {
            id: item.id ?? null,
            deliveryTimeStrategyId: item.deliveryTimeStrategyId ?? null,
            startPrintNum: item.startPrintNum ?? 0,
            endPrintNum: item.endPrintNum ?? 0,
            valueType: item.valueType ?? null,
            useHours: item.useHours ?? 0,
            sortNo: item.sortNo ?? 0,
            craftList,
            skuList
          }
        })
      }
    }
  }

  console.log('获取详情数据:', craftList.value)
  initLoading.value = false
}

const handleCutOffTimeChange = (value) => {
  // 当用户选择日期时，如果只选择了日期没有时间，默认设置为当天的00:00:00
  if (value && typeof value === 'string' && value.length === 10) {
    // 只有日期部分（YYYY-MM-DD），补充时间部分
    form.cutOffTime = value + ' 00:00:00'
  }
  console.log('截单时间变更:', value, form.cutOffTime)
}

const handleStrategyTypeChange = (value) => {
  // 根据选中的值查找对应的名称并更新表单字段
  if (value) {
    const selectedItem = deliveryTimeStrategyTypeList.value.find(
      (item) => item.arrangeTypeCode === value
    )
    if (selectedItem) {
      // 更新表单中的策略类型名称
      form.deliveryTimeStrategyTypeName = selectedItem.arrangeTypeName
    }
  } else {
    // 如果清空选择，则同时清空名称字段
    form.deliveryTimeStrategyTypeName = null
  }
}

async function init() {
  await getTemplate()
  await getCategory()
  await getDetail()
}

const { cols: productSkuCols } = useCol(
  [
    { type: 'selection', width: 35 },
    {
      label: '产品编码',
      prop: 'finishedProductCode',
      width: 120
    },
    {
      label: '产品名称',
      prop: 'finishedProductName',
      width: 120
    },
    {
      label: '材质',
      render: (h, { row }) => {
        return (
          <div class="flex flex-wrap gap-1">
            {row.selectedMaterials?.map((item) => {
              if (item.attrValueDisplay) {
                return (
                  <el-tag key={item.attrValueDevelop}>
                    {item.attrValueDisplay}
                  </el-tag>
                )
              }
              return null
            })}
          </div>
        )
      }
    },
    {
      label: '操作',
      width: 100,
      render(h, { row }) {
        return (
          <div>
            <el-button
              type="primary"
              size="small"
              link
              disabled={isDetail.value}
              onClick={() => {
                editSkuDetail.value = row
                dialogOpen.formProduct = true
              }}
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              size="small"
              link
              disabled={isDetail.value}
              onClick={() => {
                deleteSku(row)
              }}
            >
              删除
            </el-button>
          </div>
        )
      }
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'ProductSkuTable'
  }
)

const { cols: craftCols } = useCol(
  [
    { type: 'selection', width: 40 },
    // {
    //   label: '工艺编码',
    //   prop: 'craftCode',
    //   width: 120
    // },
    {
      label: '工艺',
      render: (h, { row, $index }) => {
        // 单行编辑模式
        if (craftEditingRowIndex.value === $index) {
          return (
            <div class="flex flex-wrap gap-1">
              {row.craftList &&
                row.craftList.map((item) => (
                  <el-tooltip content={item.craftCode} placement="top">
                    <el-tag
                      key={item.craftCode}
                      closable
                      disable-transitions
                      onClose={() => editDelCraft(row, item)}
                    >
                      {item.craftName}
                    </el-tag>
                  </el-tooltip>
                ))}
              {(row.skuList?.length === 0 || !row.skuList) && (
                <el-tag
                  class="cursor-pointer"
                  type="success"
                  effect="dark"
                  disable-transitions
                  onClick={() => addCraft(row, $index)}
                >
                  添加
                </el-tag>
              )}
            </div>
          )
        }

        // 整表编辑模式
        if (isCraftEditing.value) {
          return (
            <div class="flex flex-wrap gap-1">
              {row.craftList &&
                row.craftList.map((item) => (
                  <el-tooltip content={item.craftCode} placement="top">
                    <el-tag
                      key={item.craftCode}
                      closable
                      disable-transitions
                      onClose={() => editDelCraft(row, item)}
                    >
                      {item.craftName}
                    </el-tag>
                  </el-tooltip>
                ))}
              {(row.skuList?.length === 0 || !row.skuList) && (
                <el-tag
                  class="cursor-pointer"
                  type="success"
                  effect="dark"
                  disable-transitions
                  onClick={() => addCraft(row, $index)}
                >
                  添加
                </el-tag>
              )}
            </div>
          )
        } else {
          return (
            <div class="flex flex-wrap gap-1">
              {row.craftList &&
                row.craftList.map((item) => (
                  <el-tooltip content={item.craftCode} placement="top">
                    <el-tag disable-transitions key={item.craftCode}>
                      {item.craftName}
                    </el-tag>
                  </el-tooltip>
                ))}
            </div>
          )
        }
      }
    },
    {
      label: '材质',
      showOverflowTooltip: false,
      render: (h, { row, $index }) => {
        // 获取SPU分组
        const getSpuGroups = (skuList) => {
          if (!skuList || skuList.length === 0) return {}

          const spuGroups = {}
          skuList.forEach((item) => {
            const spuKey = item.spuCode || '未知SPU'
            if (!spuGroups[spuKey]) {
              spuGroups[spuKey] = []
            }
            spuGroups[spuKey].push(item)
          })
          return spuGroups
        }

        // 单行编辑模式
        if (craftEditingRowIndex.value === $index) {
          const spuGroups = getSpuGroups(row.skuList)

          return (
            <div class="flex flex-wrap gap-1">
              {Object.keys(spuGroups).map((spuCode) => {
                const skus = spuGroups[spuCode]
                const spuName = skus[0]?.spuName || '未知SPU'

                return (
                  <el-popover
                    key={spuCode}
                    placement="top"
                    trigger="hover"
                    width="auto"
                  >
                    {{
                      default: () => (
                        <div class="flex flex-wrap gap-1 max-w-xs">
                          {skus.map((sku) => (
                            <el-tag
                              key={sku.skuCode}
                              closable
                              disable-transitions
                              onClose={(e) => {
                                e.stopPropagation()
                                editDelSku(row, sku)
                              }}
                            >
                              {sku.skuName}
                            </el-tag>
                          ))}
                        </div>
                      ),
                      reference: () => (
                        <el-tag
                          class="cursor-pointer"
                          disable-transitions
                          onClose={(e) => {
                            e.stopPropagation()
                            // 删除该 SPU 下的所有 SKU
                            skus.forEach((sku) => {
                              editDelSku(row, sku)
                            })
                          }}
                        >
                          {spuName} ({skus.length})
                        </el-tag>
                      )
                    }}
                  </el-popover>
                )
              })}
              {(row.craftList?.length === 0 || !row.craftList) && (
                <el-tag
                  class="cursor-pointer"
                  type="success"
                  effect="dark"
                  disable-transitions
                  onClick={() => addSku(row, $index)}
                >
                  添加
                </el-tag>
              )}
            </div>
          )
        }

        // 整表编辑模式
        if (isCraftEditing.value) {
          const spuGroups = getSpuGroups(row.skuList)

          return (
            <div class="flex flex-wrap gap-1">
              {Object.keys(spuGroups).map((spuCode) => {
                const skus = spuGroups[spuCode]
                const spuName = skus[0]?.spuName || '未知SPU'

                return (
                  <el-popover
                    key={spuCode}
                    placement="top"
                    trigger="hover"
                    width="auto"
                  >
                    {{
                      default: () => (
                        <div class="flex flex-wrap gap-1 max-w-xs">
                          {skus.map((sku) => (
                            <el-tag
                              key={sku.skuCode}
                              closable
                              disable-transitions
                              onClose={(e) => {
                                e.stopPropagation()
                                editDelSku(row, sku)
                              }}
                            >
                              {sku.skuName}
                            </el-tag>
                          ))}
                        </div>
                      ),
                      reference: () => (
                        <el-tag
                          class="cursor-pointer"
                          disable-transitions
                          onClose={(e) => {
                            e.stopPropagation()
                            // 删除该 SPU 下的所有 SKU
                            skus.forEach((sku) => {
                              editDelSku(row, sku)
                            })
                          }}
                        >
                          {spuName} ({skus.length})
                        </el-tag>
                      )
                    }}
                  </el-popover>
                )
              })}
              {(row.craftList?.length === 0 || !row.craftList) && (
                <el-tag
                  class="cursor-pointer"
                  type="success"
                  effect="dark"
                  disable-transitions
                  onClick={() => addSku(row, $index)}
                >
                  添加
                </el-tag>
              )}
            </div>
          )
        } else {
          // 默认展示模式
          const spuGroups = getSpuGroups(row.skuList)

          return (
            <div class="flex flex-wrap gap-1">
              {Object.keys(spuGroups).map((spuCode) => {
                const skus = spuGroups[spuCode]
                const spuName = skus[0]?.spuName || '未知SPU'

                return (
                  <el-popover
                    key={spuCode}
                    placement="top"
                    trigger="hover"
                    width="auto"
                  >
                    {{
                      default: () => (
                        <div class="flex flex-wrap gap-1 max-w-xs">
                          {skus.map((sku) => (
                            <el-tag key={sku.skuCode} disable-transitions>
                              {sku.skuName}
                            </el-tag>
                          ))}
                        </div>
                      ),
                      reference: () => (
                        <el-badge
                          badge-class="h-[14px] mt-[5px] text-[10px]"
                          value={skus.length}
                          type="primary"
                        >
                          <el-tag disable-transitions>{spuName}</el-tag>
                        </el-badge>
                      )
                    }}
                  </el-popover>
                )
              })}
            </div>
          )
        }
      }
    },
    {
      label: '起始印数',
      width: 120,
      render: (h, { row, $index }) => {
        // 单行编辑模式
        if (craftEditingRowIndex.value === $index) {
          return (
            <el-input
              modelValue={row.startPrintNum}
              onInput={(value) => {
                // 只允许输入非负整数
                const numValue = value.replace(/[^\d]/g, '')
                // 限制最大值为 2147483647
                const parsedValue = numValue === '' ? 0 : parseInt(numValue, 10)
                row.startPrintNum = Math.min(parsedValue, 2147483647)
              }}
              class="w-full"
            />
          )
        }

        // 整表编辑模式
        if (isCraftEditing.value) {
          return (
            <el-input
              modelValue={row.startPrintNum}
              onInput={(value) => {
                // 只允许输入非负整数
                const numValue = value.replace(/[^\d]/g, '')
                // 限制最大值为 2147483647
                const parsedValue = numValue === '' ? 0 : parseInt(numValue, 10)
                row.startPrintNum = Math.min(parsedValue, 2147483647)
              }}
              class="w-full"
            />
          )
        } else {
          return (
            <span>
              {row.startPrintNum >= 2147483647 ? '∞' : row.startPrintNum}
            </span>
          )
        }
      }
    },
    {
      label: '截止印数',
      width: 120,
      render: (h, { row, $index }) => {
        // 单行编辑模式
        if (craftEditingRowIndex.value === $index) {
          return (
            <el-input
              modelValue={row.endPrintNum}
              onInput={(value) => {
                // 只允许输入非负整数
                const numValue = value.replace(/[^\d]/g, '')
                // 限制最大值为 2147483647
                const parsedValue = numValue === '' ? 0 : parseInt(numValue, 10)
                row.endPrintNum = Math.min(parsedValue, 2147483647)
              }}
              class="w-full"
            />
          )
        }

        // 整表编辑模式
        if (isCraftEditing.value) {
          return (
            <el-input
              modelValue={row.endPrintNum}
              onInput={(value) => {
                // 只允许输入非负整数
                const numValue = value.replace(/[^\d]/g, '')
                // 限制最大值为 2147483647
                const parsedValue = numValue === '' ? 0 : parseInt(numValue, 10)
                row.endPrintNum = Math.min(parsedValue, 2147483647)
              }}
              class="w-full"
            />
          )
        } else {
          return (
            <span>{row.endPrintNum >= 2147483647 ? '∞' : row.endPrintNum}</span>
          )
        }
      }
    },
    {
      label: '取值类型',
      width: 120,
      render: (h, { row, $index }) => {
        // 单行编辑模式
        if (craftEditingRowIndex.value === $index) {
          return (
            <el-select v-model={row.valueType} class="w-full">
              {getValueList.value.map((item) => (
                <el-option
                  key={item.value}
                  label={item.label}
                  value={item.value}
                />
              ))}
            </el-select>
          )
        }

        // 整表编辑模式
        if (isCraftEditing.value) {
          return (
            <el-select v-model={row.valueType} class="w-full">
              {getValueList.value.map((item) => (
                <el-option
                  key={item.value}
                  label={item.label}
                  value={item.value}
                />
              ))}
            </el-select>
          )
        } else {
          const typeItem =
            getValueList.value.find((item) => item.value === row.valueType)
              ?.label ?? null
          return typeItem
        }
      }
    },
    {
      label: '耗时(h)',
      width: 120,
      render: (h, { row, $index }) => {
        // 单行编辑模式
        if (craftEditingRowIndex.value === $index) {
          return (
            <el-input
              modelValue={row.useHours}
              onInput={(value) => {
                // 只允许输入非负整数
                const numValue = value.replace(/[^\d]/g, '')
                row.useHours = numValue === '' ? 0 : parseInt(numValue, 10)
              }}
              class="w-full"
            />
          )
        }

        // 整表编辑模式
        if (isCraftEditing.value) {
          return (
            <el-input
              modelValue={row.useHours}
              onInput={(value) => {
                // 只允许输入非负整数
                const numValue = value.replace(/[^\d]/g, '')
                row.useHours = numValue === '' ? 0 : parseInt(numValue, 10)
              }}
              class="w-full"
            />
          )
        } else {
          return <span>{row.useHours}</span>
        }
      }
    },
    {
      label: '排序',
      width: 120,
      render: (h, { row, $index }) => {
        // 单行编辑模式
        if (craftEditingRowIndex.value === $index) {
          return (
            <el-input
              modelValue={row.sortNo}
              onInput={(value) => {
                // 只允许输入非负整数
                const numValue = value.replace(/[^\d]/g, '')
                // 限制最大值为 2147483647
                const parsedValue = numValue === '' ? 0 : parseInt(numValue, 10)
                row.sortNo = Math.min(parsedValue, 2147483647)
              }}
              class="w-full"
            />
          )
        }

        // 整表编辑模式
        if (isCraftEditing.value) {
          return (
            <el-input
              modelValue={row.sortNo}
              onInput={(value) => {
                // 只允许输入非负整数
                const numValue = value.replace(/[^\d]/g, '')
                // 限制最大值为 2147483647
                const parsedValue = numValue === '' ? 0 : parseInt(numValue, 10)
                row.sortNo = Math.min(parsedValue, 2147483647)
              }}
              class="w-full"
            />
          )
        } else {
          return <span>{row.sortNo >= 2147483647 ? '∞' : row.sortNo}</span>
        }
      }
    },
    {
      label: '操作',
      width: 150,
      render(h, { row, $index }) {
        // 单行编辑模式
        if (craftEditingRowIndex.value === $index && !isCraftEditing.value) {
          return (
            <div>
              <el-button
                type="success"
                size="small"
                link
                onClick={() => {
                  toggleRowEdit($index)
                }}
              >
                完成
              </el-button>
              <el-button
                type="danger"
                size="small"
                link
                onClick={() => {
                  // 取消编辑，恢复快照数据
                  restoreCraftListSnapshot()
                  toggleRowEdit($index)
                }}
              >
                取消
              </el-button>
              {/* <el-button
                type="primary"
                size="small"
                link
                onClick={() => {
                  copyCraftDetail(row, $index)
                }}
              >
                复制
              </el-button> */}
            </div>
          )
        }

        // 整表编辑模式
        if (isCraftEditing.value) {
          return (
            <div>
              <el-button
                type="primary"
                size="small"
                link
                onClick={() => {
                  copyCraftDetail(row, $index)
                }}
              >
                复制
              </el-button>
              <el-button
                type="danger"
                size="small"
                link
                onClick={() => {
                  deleteCraft(row)
                }}
              >
                删除
              </el-button>
            </div>
          )
        } else {
          // 默认显示模式
          return (
            <div>
              <el-button
                type="primary"
                size="small"
                link
                onClick={() => {
                  toggleRowEdit($index)
                }}
              >
                编辑
              </el-button>
              <el-button
                type="primary"
                size="small"
                link
                onClick={() => {
                  copyCraftDetail(row, $index)
                }}
              >
                复制
              </el-button>
              <el-button
                type="danger"
                size="small"
                link
                onClick={() => {
                  deleteCraft(row)
                }}
              >
                删除
              </el-button>
            </div>
          )
        }
      }
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'CraftTable'
  }
)

const copyCraftDetail = (val, index) => {
  // 创建一个深度克隆的对象副本并分配一个新的唯一ID
  const copiedVal = JSON.parse(JSON.stringify(val))
  // 确保生成唯一的ID，避免冲突
  copiedVal.id = Date.now() + Math.random()

  // 确保所有嵌套对象也有新的引用
  if (copiedVal.craftList) {
    copiedVal.craftList = copiedVal.craftList.map((craft) => ({ ...craft }))
  }

  if (copiedVal.skuList) {
    copiedVal.skuList = copiedVal.skuList.map((sku) => ({ ...sku }))
  }

  craftList.value.splice(index + 1, 0, copiedVal)
}

const copyCraft = (val) => {
  let list = null
  list = craftTableRef.value.getSelectionRows()
  if (!list.length) {
    list = val
  }
  copy(JSON.stringify(list))
  ElMessage.success('复制成功')
}
const pasteCraft = () => {
  pasteDataDialog.value = true
}

const setData = () => {
  try {
    if (typeof pasteData.value === 'string') {
      const data = JSON.parse(pasteData.value)
      if (!Array.isArray(data)) {
        return ElMessage.error('粘贴数据格式错误')
      }
      craftList.value = data
    }
  } catch (e) {
    ElMessage.error(`粘贴错误: ${e.message}`)
  }
  pasteData.value = ''
  pasteDataDialog.value = false
}

const templateFormat = (val) => {
  return (
    (val &&
      deliveryTimeStrategyTypeList.value.find((i) => i.arrangeTypeCode === val)
        .arrangeTypeName) ||
    ''
  )
}

const handleProductSkuSelect = (val) => {
  productSkuSelect.value = val
}

const selectSku = () => {
  // console.log('selectSku', productSkuList.value)
  editSkuDetail.value = {}
  dialogOpen.formProduct = true
}

const deleteSku = (row) => {
  // 修复逻辑：当没有传入row且没有选中项时，直接返回
  const isBatch = !row

  // 如果既没有传入row也没有选中项，直接返回
  if (!row && productSkuSelect.value.length === 0) {
    ElMessage.warning('请先选择要删除的项')
    return
  }

  const deleteItems = isBatch ? productSkuSelect.value : [row]

  const message = isBatch
    ? `确定要删除选中的 ${deleteItems.length} 项吗？`
    : '确定要删除该项吗？'
  // console.log(123123, isBatch, !row, productSkuSelect.value.length > 0)
  ElMessageBox.confirm(message, '提示', {
    type: 'warning',
    confirmButtonText: '确定',
    cancelButtonText: '取消'
  })
    .then(async () => {
      if (isBatch) {
        // 批量删除
        const deleteCodes = deleteItems.map((item) => item.finishedProductCode)
        productSkuList.value = productSkuList.value.filter(
          (item) => !deleteCodes.includes(item.finishedProductCode)
        )
        // 清空选择
        productSkuSelect.value = []
      } else {
        // 单个删除
        productSkuList.value = productSkuList.value.filter(
          (item) => item.finishedProductCode !== row.finishedProductCode
        )
      }
      // 使用 nextTick 确保 DOM 更新后再调整表格
      await nextTick()
      productSkuTableRef.value?.doLayout()
      ElMessage.success(isBatch ? '批量删除成功' : '删除成功')
    })
    .catch(() => {
      // 用户取消删除
    })
}

const addCraft = (row, index) => {
  // 如果row存在，则表示是编辑模式，需要记录编辑详情
  if (row && row.craftList) {
    editCraftDetail.value = row.craftList.map((item) => item.craftCode)
    craftEditingRowIndex.value = index
  } else {
    // 新增模式清空编辑详情
    editCraftDetail.value = []
  }

  // 如果当前不在编辑模式下，创建快照
  if (!isCraftEditing.value && craftEditingRowIndex.value === -1) {
    restoreCraftListSnapshot()
  }
  dialogOpen.craft = true
}

// 修改 addSku 函数
const addSku = (row, index) => {
  // 清空之前的编辑详情
  editCraftDetail2.value = []

  // 如果row存在，则表示是编辑模式，需要记录编辑详情
  if (row && row.skuList) {
    // 遍历当前行的skuList，提取spuList信息
    row.skuList.forEach((sku) => {
      // 确保spuList存在并且不重复添加
      if (sku.spuList && sku.spuList.originMaterialSpuCode) {
        // 检查是否已经添加过该SPU
        const isAlreadyAdded = editCraftDetail2.value.some(
          (item) =>
            item.originMaterialSpuCode === sku.spuList.originMaterialSpuCode
        )

        if (!isAlreadyAdded) {
          editCraftDetail2.value.push(sku.spuList)
        }
      }
    })
    craftEditingRowIndex.value = index !== undefined ? index : -1
  } else {
    // 新增模式或row为null的情况，保持editCraftDetail2为空数组
    craftEditingRowIndex.value = -1
  }

  // 如果当前不在编辑模式下，创建快照
  if (!isCraftEditing.value && craftEditingRowIndex.value === -1) {
    restoreCraftListSnapshot()
  }
  dialogOpen.sku = true
}

const handleCraftSelect = (val) => {
  craftSelect.value = val
}

const editDelCraft = (row, craft) => {
  row.craftList = row.craftList.filter(
    (item) => item.craftCode !== craft.craftCode
  )
}

const editDelSku = (row, sku) => {
  row.skuList = row.skuList.filter((item) => item.skuCode !== sku.skuCode)
}

const deleteCraft = (row) => {
  // 区分单个删除和批量删除
  const isBatch = !row

  // 如果是批量删除但没有选中项，直接返回
  if (isBatch && craftSelect.value.length === 0) {
    ElMessage.warning('请先选择要删除的项')
    return
  }

  const deleteItems = isBatch ? craftSelect.value : [row]

  const message = isBatch
    ? `确定要删除选中的 ${deleteItems.length} 项吗？`
    : '确定要删除该项吗？'

  ElMessageBox.confirm(message, '提示', {
    type: 'warning',
    confirmButtonText: '确定',
    cancelButtonText: '取消'
  })
    .then(() => {
      if (isBatch) {
        // 批量删除 - 使用对象引用来精确匹配
        const deleteSet = new Set(deleteItems)
        craftList.value = craftList.value.filter((item) => !deleteSet.has(item))
        // 清空选择
        craftSelect.value = []
      } else {
        // 单个删除 - 使用对象引用来精确匹配
        const index = craftList.value.indexOf(row)
        if (index !== -1) {
          craftList.value = [
            ...craftList.value.slice(0, index),
            ...craftList.value.slice(index + 1)
          ]
        }
      }

      ElMessage.success(isBatch ? '批量删除成功' : '删除成功')
    })
    .catch(() => {
      // 用户取消删除
    })
}

const toggleCraftEdit = () => {
  // 如果当前是从编辑状态切换到完成状态
  if (isCraftEditing.value) {
    // 检查是否有工艺和材质列表都为空的记录，如果有则删除
    const validCraftList = craftList.value.filter((item) => {
      // 保留 craftList 或 skuList 存在且不为空的记录
      return (
        (item.craftList && item.craftList.length > 0) ||
        (item.skuList && item.skuList.length > 0)
      )
    })

    // 如果过滤后的列表长度不同，说明有无效记录被删除
    if (validCraftList.length !== craftList.value.length) {
      craftList.value = validCraftList
      // ElMessage.info('已自动删除无工艺和材质的记录')
    }

    // 根据 sortNo 排序，如果没有 sortNo 或值相同则保持原顺序
    craftList.value.sort((a, b) => {
      const sortA = a.sortNo !== undefined ? a.sortNo : 0
      const sortB = b.sortNo !== undefined ? b.sortNo : 0
      return sortA - sortB
    })

    // 重置单行编辑索引
    craftEditingRowIndex.value = -1

    // 清除快照
    craftListSnapshot.value = []
  } else {
    // 进入编辑状态前，创建数据快照
    craftListSnapshot.value = JSON.parse(JSON.stringify(craftList.value))
  }

  // 切换编辑状态
  isCraftEditing.value = !isCraftEditing.value
}

// 添加单行编辑的方法
const toggleRowEdit = (index) => {
  // 如果点击的是当前正在编辑的行，则完成编辑
  if (craftEditingRowIndex.value === index) {
    // 完成编辑时根据 sortNo 排序
    craftList.value.sort((a, b) => {
      const sortA = a.sortNo !== undefined ? a.sortNo : 0
      const sortB = b.sortNo !== undefined ? b.sortNo : 0
      return sortA - sortB
    })

    craftEditingRowIndex.value = -1

    // 清除快照
    craftListSnapshot.value = []
  } else {
    // 如果当前正在编辑另一行，需要先恢复快照再切换到新行
    if (craftEditingRowIndex.value !== -1) {
      // 恢复快照数据（取消未保存的修改）
      restoreCraftListSnapshot()
    }

    // 如果当前已经在整表编辑模式下，则不创建快照
    if (!isCraftEditing.value) {
      // 开始编辑该行前，创建数据快照
      craftListSnapshot.value = JSON.parse(JSON.stringify(craftList.value))
    }
    // 否则开始编辑该行
    craftEditingRowIndex.value = index
  }
}

// 添加用于恢复快照数据的方法
const restoreCraftListSnapshot = () => {
  if (craftListSnapshot.value.length > 0) {
    console.log('恢复快照数据', craftListSnapshot.value)
    craftList.value = JSON.parse(JSON.stringify(craftListSnapshot.value))
    craftListSnapshot.value = []
    // // 保存当前列表中的新增行（id为0的行认为是新增的）
    // const addedRows = craftList.value.filter((row) => row.id === 0)

    // // 恢复快照数据
    // const restoredList = JSON.parse(JSON.stringify(craftListSnapshot.value))

    // // 将新增的行添加回去
    // addedRows.forEach((row) => {
    //   restoredList.push(JSON.parse(JSON.stringify(row)))
    // })

    // craftList.value = restoredList
    // craftListSnapshot.value = JSON.parse(JSON.stringify(restoredList))
  }
}

// 添加全局点击监听器，用于自动完成编辑状态
const handleClickOutside = (event) => {
  // 检查是否点击在弹出的选择工艺或材质对话框上
  const isClickOnPopover =
    event.target.closest('.el-dialog') ||
    event.target.closest('.el-popover') ||
    event.target.closest('.el-overlay-dialog') ||
    event.target.closest('.el-select-dropdown') ||
    event.target.closest('.el-dropdown-menu') ||
    event.target.closest('.el-cascader__dropdown') ||
    event.target.closest('.el-autocomplete-suggestion') ||
    event.target.closest('.submitBtn')

  // const isClickOnCraftEditBtn = event.target.closest('.addCraftBtn')

  // 检查是否处于编辑状态
  if (isCraftEditing.value) {
    // 获取工艺表格的DOM元素
    const craftTableElement = craftTableRef.value?.$el
    const craftEditBtnElement = craftEditBtn.value?.$el || craftEditBtn.value

    // 如果点击的元素不在工艺表格内部，也不在编辑按钮内部，则完成编辑
    const isClickInsideTable =
      craftTableElement && craftTableElement.contains(event.target)
    const isClickOnEditBtn =
      craftEditBtnElement && craftEditBtnElement.contains(event.target)

    // if (isClickOnCraftEditBtn) {
    //   restoreCraftListSnapshot()
    //   toggleCraftEdit()
    //   return
    // }

    if (!isClickInsideTable && !isClickOnEditBtn && !isClickOnPopover) {
      // 恢复快照数据（撤销未保存的修改）
      restoreCraftListSnapshot()
      toggleCraftEdit()
      console.log('编辑完成')
      return
    }
  }

  // 检查是否处于单行编辑状态
  if (craftEditingRowIndex.value !== -1) {
    // 获取工艺表格的DOM元素
    const craftTableElement = craftTableRef.value?.$el

    // 如果点击的元素不在工艺表格内部，则完成单行编辑
    if (
      craftTableElement &&
      !craftTableElement.contains(event.target) &&
      !isClickOnPopover
    ) {
      // 恢复快照数据（撤销未保存的修改）
      restoreCraftListSnapshot()
      console.log('单行编辑完成', craftListSnapshot.value)
      craftEditingRowIndex.value = -1
    }
  }
}

const handleAddAttributes = (val) => {
  dialogOpen.formProduct = false

  // 检查是否是编辑模式（通过 editSkuDetail 是否有值来判断）
  const isEditMode =
    editSkuDetail.value && Object.keys(editSkuDetail.value).length > 0

  if (isEditMode) {
    // 编辑模式：只更新对应的项
    const editedItem = val.find(
      (item) =>
        item.isEdited ||
        item.finishedProductCode === editSkuDetail.value.finishedProductCode
    )

    if (editedItem) {
      // 查找在 productSkuList 中的位置
      const index = productSkuList.value.findIndex(
        (item) => item.finishedProductCode === editedItem.finishedProductCode
      )

      if (index !== -1) {
        // 创建新数组确保响应性更新
        const updatedList = [...productSkuList.value]
        updatedList[index] = {
          ...updatedList[index],
          ...editedItem,
          selectedMaterials: editedItem.selectedMaterials
        }
        productSkuList.value = updatedList
      } else {
        // 如果在列表中找不到，则添加到列表末尾
        productSkuList.value = [...productSkuList.value, editedItem]
      }
    }

    // 清除编辑详情
    editSkuDetail.value = {}
  } else {
    // 添加模式：用新选择的结果替换现有列表
    // 使用展开运算符创建新数组确保响应性
    productSkuList.value = [...val]
  }
}

const handleAddAttributes2 = (val) => {
  dialogOpen.craft = false

  // 判断是否处于编辑状态（包括整表编辑和单行编辑）
  const isEditing = isCraftEditing.value || craftEditingRowIndex.value !== -1

  // 构建新对象的基础属性
  const newObj = {
    id: 0,
    deliveryTimeStrategyId: 0,
    startPrintNum: 0,
    endPrintNum: 2147483647,
    sortNo: 0,
    valueType: getValueList.value[0].value,
    useHours: 0,
    craftList: val.map((item) => ({
      craftCode: item.effectCraftCode,
      craftName: item.effectCraftName
    })),
    skuList: []
  }

  if (isEditing) {
    if (craftEditingRowIndex.value !== -1) {
      // 获取原对象以保留其属性
      const originalObj = craftList.value[craftEditingRowIndex.value]
      if (originalObj) {
        // 保留原对象的重要属性
        newObj.id = originalObj.id || newObj.id
        newObj.deliveryTimeStrategyId =
          originalObj.deliveryTimeStrategyId || newObj.deliveryTimeStrategyId
        newObj.startPrintNum =
          originalObj.startPrintNum !== undefined
            ? originalObj.startPrintNum
            : newObj.startPrintNum
        newObj.endPrintNum =
          originalObj.endPrintNum !== undefined
            ? originalObj.endPrintNum
            : newObj.endPrintNum
        newObj.sortNo =
          originalObj.sortNo !== undefined ? originalObj.sortNo : newObj.sortNo
        newObj.valueType = originalObj.valueType || newObj.valueType
        newObj.useHours =
          originalObj.useHours !== undefined
            ? originalObj.useHours
            : newObj.useHours
      }

      // 替换已有的对象（编辑模式）
      const updatedList = [...craftList.value]
      updatedList[craftEditingRowIndex.value] = newObj
      craftList.value = updatedList

      // 完成单行编辑
      craftEditingRowIndex.value = -1
    } else {
      // 如果没找到匹配项，则添加到列表末尾
      craftList.value = [...craftList.value, newObj]
    }
  } else {
    craftListSnapshot.value = JSON.parse(JSON.stringify(craftList.value))

    // 新增模式：添加新对象到列表开头并进入编辑状态
    craftList.value.unshift(newObj)
    // 进入单行编辑状态，编辑第一行
    craftEditingRowIndex.value = 0
  }

  // 清除编辑详情
  editCraftDetail.value = []
}

const handleAddAttributes3 = (val) => {
  dialogOpen.sku = false

  // 判断是否处于编辑状态（包括整表编辑和单行编辑）
  const isEditing = isCraftEditing.value || craftEditingRowIndex.value !== -1

  // 构建新对象的基础属性
  const newObj = {
    id: 0,
    deliveryTimeStrategyId: 0,
    startPrintNum: 0,
    endPrintNum: 2147483647,
    sortNo: 0,
    valueType: getValueList.value[0]?.value,
    useHours: 0,
    skuList: val.flatMap((item) =>
      item.selectSkus.map((item2) => ({
        skuCode: item2.originMaterialSkuCode,
        skuName: item2.materialSkuName,
        spuCode: item.originMaterialSpuCode,
        spuName: item.materialSpuName,
        spuList: item
      }))
    ),
    craftList: []
  }

  if (isEditing) {
    if (craftEditingRowIndex.value !== -1) {
      // 获取原对象以保留其属性
      const originalObj = craftList.value[craftEditingRowIndex.value]
      if (originalObj) {
        // 保留原对象的重要属性
        newObj.id = originalObj.id || newObj.id
        newObj.deliveryTimeStrategyId =
          originalObj.deliveryTimeStrategyId || newObj.deliveryTimeStrategyId
        newObj.startPrintNum =
          originalObj.startPrintNum !== undefined
            ? originalObj.startPrintNum
            : newObj.startPrintNum
        newObj.endPrintNum =
          originalObj.endPrintNum !== undefined
            ? originalObj.endPrintNum
            : newObj.endPrintNum
        newObj.sortNo =
          originalObj.sortNo !== undefined ? originalObj.sortNo : newObj.sortNo
        newObj.valueType = originalObj.valueType || newObj.valueType
        newObj.useHours =
          originalObj.useHours !== undefined
            ? originalObj.useHours
            : newObj.useHours
      }

      // 替换已有的对象（编辑模式）
      const updatedList = [...craftList.value]
      updatedList[craftEditingRowIndex.value] = newObj
      craftList.value = updatedList

      // 完成单行编辑
      craftEditingRowIndex.value = -1
    } else {
      // 如果没找到匹配项，则添加到列表末尾
      craftList.value = [...craftList.value, newObj]
    }
  } else {
    craftListSnapshot.value = JSON.parse(JSON.stringify(craftList.value))

    // 新增模式：添加新对象到列表开头并进入编辑状态
    craftList.value.unshift(newObj)
    // 进入单行编辑状态，编辑第一行
    craftEditingRowIndex.value = 0
  }

  // 清除编辑详情
  editCraftDetail2.value = []
}
init()

// 监听和移除全局点击事件
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style lang="scss" scoped></style>
