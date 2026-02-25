<template>
  <div class="h-full px-40 py-5" v-if="!loading">
    <router-link
      :to="{ name: 'LabelGoodsList' }"
      class="hover:text-blue-500 transition-colors"
    >
      <el-icon :size="24" style="margin: auto">
        <Back />
      </el-icon>
      <span class="text-3xl">货品匹配</span>
    </router-link>
    <div>
      <div class="flex mt-8 space-x-3">
        <el-input
          class="!w-[300px]"
          readonly
          :model-value="form.matchProductName"
        ></el-input>
      </div>
      <div class="mt-10">
        <el-alert
          :closable="false"
          title="目前只匹配 长 宽 数量 款数"
          type="warning"
          show-icon
        />
        <div class="mt-6 grid grid-cols-2 gap-x-14 gap-y-5">
          <div
            v-for="attr in matchAttrs"
            :key="attr.label"
            class="flex justify-between items-center"
          >
            <span class="text-sm">匹配产品{{ attr.label }}属性</span>
            <el-select
              class="w-7/12"
              v-model="form[attr.key]"
              :disabled="isDetail"
            >
              <el-option
                v-for="opt in detail.proprietaryAttrList"
                :key="opt.attrCode"
                :label="`${opt.attrName} [${opt.attrCode}]`"
                :value="opt.attrCode"
              >
              </el-option>
            </el-select>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-sm">匹配点三SPU列表</span>
            <el-select
              :disabled="isDetail"
              v-model="selectSpu"
              multiple
              filterable
              class="w-7/12"
            >
              <el-option
                v-for="spu in spus"
                :key="spu.outerId"
                :label="`${spu.title}[${spu.outerId}]`"
                :value="spu.outerId"
              />
            </el-select>
          </div>
        </div>
      </div>
      <div class="mt-10">
        <div>
          <div class="flex justify-between items-center">
            <div class="text-lg font-bold">材质列表</div>
            <div>
              <el-button type="primary" plain @click="() => showAddMaterials = true">新增</el-button>
              <el-button type="danger" plain @click="deleteMaterials">批量删除</el-button>
            </div>
          </div>
          <div class="mt-4">
            <qy-table :min-height="350" border :data="materials"
             @selection-change="materialsSelect">
              <material-cols />
            </qy-table>
          </div>
        </div>
      </div>
      <div class="mt-10">
        <div>
          <div class="flex justify-between items-center">
            <div class="text-lg font-bold">工艺列表</div>
            <div>
              <el-button type="primary" plain @click="showAddCrafts = ture">新增</el-button>
              <el-button type="danger" plain @click="deleteCraft">批量删除</el-button>
            </div>
          </div>
          <div class="mt-4">
            <qy-table :min-height="350" border :data="crafts"
             @selection-change="craftsSelect" >
              <craft-cols />
            </qy-table>
          </div>
        </div>
      </div>
      <div class="mt-10">
        <div>
          <div class="text-lg font-bold">策略列表</div>
          <div class="">
            <ProductFormula
              ref="product"
              :isEdit="false"
              :defaultData="strategy"
            ></ProductFormula>
          </div>
        </div>
      </div>
    </div>
    <SelectGood
      :open="selectGoodDialog"
      @close="selectGoodDialog = false"
      @add="handleSelectGood"
    />
  </div>
  <div v-else>
    <el-skeleton :rows="17"></el-skeleton>
  </div>
  <AddMaterials
   @update="updateMaterials"
   @close="showAddMaterials = false"
   :open="showAddMaterials"
   :matchCaches="matchCaches" />
   
  <AddCrafts
   @update="updateCrafts"
   @close="showAddCrafts = false"
   :open="showAddCrafts"
   :craftRes="craftRes"
   />
</template>
<script setup lang="tsx" name="LabelGoodsMatchEdit">
import { ref, reactive, computed, onActivated } from 'vue'
import SelectGood from '@/components/SelectGood/index.vue'
import ProductFormula from './ProductFormula/index.vue'
import to from 'await-to-js'
import { without } from 'lodash-es'
import { DianSanAPI, MatchAPI, QuoteAPI, RequestAPI } from '@api/index'
import { useCol, useReload } from '@qiyin/hooks'
import { afterSubmit, useBottomBar } from '@/hooks'
import { ElButton, ElMessage } from 'element-plus'
import { useRouter, useRoute } from 'vue-router'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import AddMaterials from "./addMaterials.vue";
import AddCrafts from "./addCrafts.vue";
const router = useRouter()
const route = useRoute()
const isEdit = computed(() => route.name === ROUTE_NAME_ENUM.GOODS_MATCH_EDIT)
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.GOODS_MATCH_DETAIL
)
const useSubmit = afterSubmit()

const loading = ref(true)
const selectGoodDialog = ref(false)
const detail = ref()
const spus = ref([])
const selectSpu = ref([])
const strategy = ref()
const submitLoading = ref(false)
const detailRes = ref()
const materials = ref([])
const crafts = ref([])
const matchCaches = ref([])
const selectC = ref([])
const selectM = ref([])
const craftRes = ref([])
const showAddMaterials = ref(false)
const showAddCrafts = ref(false)
const form = reactive({
  matchProductCode: '',
  matchProductName: '',
  matchQuoteCode: '',
  matchQuoteName: '',
  matchDiansanCategory: '',
  remark: '',
  matchLengthAttrCode: '',
  matchWidthAttrCode: '',
  matchKindAttrCode: '',
  matchCountAttrCode: '',
  matchCraftList: [
    {
      matchId: 0,
      matchProductCraftCode: '',
      matchProductCraftName: '',
      matchDiansanCraftName: '',
      matchExtraAttrType: 0,
      sortNo: 0
    }
  ],
  matchSkuList: [
    {
      matchId: 0,
      matchProductSkuCode: '',
      matchProductSkuName: '',
      matchDiansanSkuName: '',
      sortNo: 0
    }
  ]
})
const matchAttrs = ref([
  {
    label: '长度',
    searchKey: '长',
    key: 'matchLengthAttrCode'
  },
  {
    label: '宽度',
    searchKey: '宽',
    key: 'matchWidthAttrCode'
  },
  {
    label: '数量',
    searchKey: '数量',
    key: 'matchCountAttrCode'
  },
  {
    label: '款数',
    searchKey: '款',
    key: 'matchKindAttrCode'
  }
])

useBottomBar(
  (h) => {
    return (
      detail.value && (
        <ElButton type="primary" onClick={submit} loading={submitLoading.value}>
          提交
        </ElButton>
      )
    )
  },
  { id: 'LabelGoodsMatchEdit' }
)

const { cols: materialCols } = useCol([
{ type: 'selection', width: 55 },
  { label: 'SKU名称', prop: 'matchProductSkuName', type: 'edit-input' },
  {
    label: 'SKU编码',
    prop: 'matchProductSkuCode',
    type: 'edit-input'
  },
  {
    label: '点三数据匹配字段名',
    prop: 'matchDiansanSkuName',
    type: isDetail.value ? null : 'edit-autocomplete',
    autocompleteOptions: computed(() => {
      return Object.values(matchCaches.value ?? {}).map((value) => ({
        value: value.specName
      }))
    })
  }
])

const { cols: craftCols } = useCol([
  { type: 'selection', width: 55 },
  { label: '工艺名称', prop: 'matchProductCraftName', type: 'edit-input' },
  {
    label: '工艺编码',
    prop: 'matchProductCraftCode',
    type: 'edit-input'
  },
  {
    label: '属性编码',
    prop: 'productCraftAttrCode',
    formatter(row) {
      return `${row.productCraftAttrCode ?? ''}-${row.productCraftAttrValueCode ?? ''}`
    },
    type: 'edit-input'
  },
  {
    label: '点三数据匹配字段名',
    prop: 'matchDiansanCraftName',
    type: isDetail.value ? null : 'edit-autocomplete',
    autocompleteOptions: computed(() => {
      return Object.values(craftRes.value ?? {}).map((value) => ({
        value: value.craftName
      }))
    }),
    onSelect(props, val) {
      const item = craftRes.value.find((i) => i.craftName === val)
      props.row.matchExtraAttrType = +item.craftType
    }
  },
  {
    label: '属性类型',
    prop: 'matchExtraAttrType',
    type: isDetail.value ? null : 'edit-select',
    formatter(r, c, v) {
      return !isDetail.value ? v : v === 0 ? '无属性' : '1个数字属性'
    },
    options: [
      {
        label: '无属性',
        value: 0
      },
      {
        label: '1个数字属性',
        value: 1
      }
    ]
  }
])
function updateCrafts(obj) {
  crafts.value.push(obj)
  showAddCrafts.value = false

}
function craftsSelect(e) {
  selectC.value = e
}
function deleteCraft() {
  crafts.value = without(crafts.value, ...selectC.value)
  selectC.value = []
}
function updateMaterials(obj) {
  console.log({ obj })
  materials.value.push(obj)
  showAddMaterials.value = false
}
function materialsSelect(e) {
  selectM.value = e
}
function deleteMaterials() {
  materials.value = without(materials.value, ...selectM.value)
  selectM.value = []
}
async function submit() {
  submitLoading.value = true
  const [err, res] = await to(
    MatchAPI.updateProductMatch({
      ...form,
      matchId: detailRes.value.matchId,
      updateVersion: detailRes.value.updateVersion,
      matchDiansanCategory: selectSpu.value.join(','),
      matchCraftList: crafts.value.map((craft) => ({
        matchProductCraftCode: craft.matchProductCraftCode,
        matchProductCraftName: craft.matchProductCraftName,
        matchDiansanCraftName: craft.matchDiansanCraftName,
        matchExtraAttrType: craft.matchExtraAttrType,
        productCraftAttrCode: craft.productCraftAttrCode,
        productCraftAttrValueCode: craft.productCraftAttrValueCode,
        matchDiansanCraftId: craft.matchDiansanCraftId
      })),
      matchSkuList: materials.value.map((material) => ({
        matchProductSkuCode: material.matchProductSkuCode,
        matchProductSkuName: material.matchProductSkuName,
        matchDiansanSkuName: material.matchDiansanSkuName
      }))
    })
  )
  if (!err) {
    ElMessage.success('保存货品匹配规则成功')
    useSubmit({ to: 'LabelGoodsList' })
  }

  submitLoading.value = false
}

async function handleSelectGood([good]) {
  selectGoodDialog.value = false
  loading.value = true
  const [err, res] = await to(
    QuoteAPI.getProductDetails({
      code: good.finishedProductCode
    })
  )
  const [strategyErr, strateRes] = await to(
    RequestAPI.getProductTemplateTree({
      code: good.finishedProductCode
    })
  )
  const [spuErr, spuRes] = await to(RequestAPI.getSpus())
  if (!spuErr) {
    spus.value = spuRes.data
  }
  if (!strategyErr) {
    strategy.value = strateRes.data
  }
  if (!err) {
    detail.value = res.data
    form.matchProductCode = res.data.finishedProductCode
    form.matchProductName = res.data.finishedProductName
  }
  loading.value = false
}

useReload('matchId', init)

async function init() {
  if (isDetail.value || isEdit.value) {
    const [err, res] = await to(
      MatchAPI.getDetails({
        matchId: route.query.matchId as any as number,
        matchDiansanCategory: ''
      })
    )
    const [matchCacheErr, matchCacheRes] = await to(
      DianSanAPI.getDsSkuList({ page: 1 })
    )
    const [craftErr, craftCacheRes] = await to(
      DianSanAPI.getDsCraftList({ page: 1 })
    )
    detailRes.value = res.data
    matchCaches.value = matchCacheRes.data
    craftRes.value = craftCacheRes.data
    ;[
      'matchCountAttrCode',
      'matchKindAttrCode',
      'matchLengthAttrCode',
      'matchWidthAttrCode'
    ].forEach((item) => {
      form[item] = res.data[item]
    })
    handleSelectGood([
      {
        finishedProductCode: res.data.matchProductCode
      }
    ])
    selectSpu.value = res.data.matchDiansanCategory.split(',')
    materials.value = res.data.matchSkuList
    crafts.value = res.data.matchCraftList
  }
}

init()
</script>
