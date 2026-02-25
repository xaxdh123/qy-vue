<template>
  <div class="h-full px-40 py-5" v-if="!loading">
    <router-link
      :to="{ name: 'CardList' }"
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
          :model-value="form.matchMpName"
        ></el-input>
      </div>
      <div class="mt-10">
        <div>
          <div class="text-lg font-bold">材质列表</div>
          <div class="mt-4">
            <qy-table :min-height="350" border :data="materials">
              <material-cols />
            </qy-table>
          </div>
        </div>
      </div>
      <div class="mt-10">
        <div>
          <div class="text-lg font-bold">工艺列表</div>
          <div class="mt-4">
            <qy-table :min-height="350" border :data="crafts">
              <craft-cols />
            </qy-table>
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
</template>
<script setup lang="tsx" name="CardMatchEdit">
import { ref, reactive, computed, onActivated } from 'vue'
import SelectGood from '@/components/SelectGood/index.vue'
import ProductFormula from './ProductFormula/index.vue'
import to from 'await-to-js'
import {
  DianSanAPI,
  MatchAPI,
  QuoteAPI,
  RequestAPI,
  SdmatchAPI,
  MpzjmatchAPI
} from '@api/index'
import { useCol, useReload } from '@qiyin/hooks'
import { afterSubmit, useBottomBar } from '@/hooks'
import { ElButton, ElMessage } from 'element-plus'
import { useRouter, useRoute } from 'vue-router'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'

const router = useRouter()
const route = useRoute()
const isEdit = computed(() => route.name === ROUTE_NAME_ENUM.CARD_MATCH_EDIT)
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.CARD_MATCH_DETAIL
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
const craftRes = ref([])
const form = reactive({
  matchId: 0,
  matchMpCode: '',
  matchMpName: '',
  matchMpCateCode: '',
  matchMpCateName: '',
  matchDiansanCategoryIds: '',
  elementList: '',
  typeList: '',
  craftIst: '',
  sizeGroup: '',
  remark: '',
  sortNo: '',
  curStatus: '',
  isDel: '',
  updateVersion: 0,
  createTime: '',
  matchCraftList: [
    {
      matchId: 0,
      matchMpCraftCode: '',
      matchMpCraftName: '',
      matchDiansanCraftName: '',
      matchDiansanCraftId: 0,
      matchSdStandValue: '',
      matchExtraAttrType: '',
      matchMpAttrCode: '',
      matchMpAttrValueCode: '',
      sortNo: ''
    }
  ],
  matchSkuList: [
    {
      matchId: 0,
      matchProductSkuCode: '',
      matchProductSkuName: '',
      matchDiansanSkuId: 0,
      matchDiansanSkuName: '',
      sortNo: ''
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

useBottomBar((h) => {
  return (
    isEdit.value && (
      <ElButton type="primary" onClick={submit} loading={submitLoading.value}>
        提交
      </ElButton>
    )
  )
}, { id: 'CardMatchEdit'})

const { cols: materialCols } = useCol([
  { label: '材质名称', prop: 'matchProductSkuName' },
  // {
  //   label: 'SKU编码',
  //   prop: 'matchProductSkuCode'
  // },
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
  { label: '工艺名称', prop: 'matchMpCraftName' },
  {
    label: '属性',
    prop: 'matchMpAttrCode',
    render(h, { row }) {
      return (
        <div
          class={
            row.matchExtraAttrType === 2 ? 'line-through text-red-400' : ''
          }
        >
          {row.matchMpAttrCode}
        </div>
      )
    }
  },
  {
    label: '属性值',
    prop: 'matchMpAttrValueCode'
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
      },
      {
        label: '固定值',
        value: 2
      }
    ]
  }
])

async function submit() {
  submitLoading.value = true
  const [err, res] = await to(
    MpzjmatchAPI.updateProductMatch({
      ...form,
      matchId: detailRes.value.matchId,
      updateVersion: detailRes.value.updateVersion,
      matchDiansanCategory: selectSpu.value.join(','),
      matchCraftList: crafts.value.map((craft) => ({
        matchId: craft.matchId,
        matchMpCraftCode: craft.matchMpCraftCode,
        matchMpCraftName: craft.matchMpCraftName,
        matchDiansanCraftName: craft.matchDiansanCraftName,
        matchDiansanCraftId: craft.matchDiansanCraftId,
        matchSdStandValue: craft.matchSdStandValue,
        matchExtraAttrType: craft.matchExtraAttrType,
        matchMpAttrCode:
          craft?.matchExtraAttrType === 2 ? '' : craft?.matchMpAttrCode,
        matchMpAttrValueCode: craft.matchMpAttrValueCode,
        sortNo: craft.sortNo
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
    useSubmit({ to: 'CardList' })
  }

  submitLoading.value = false
}

async function handleSelectGood([good]) {
  selectGoodDialog.value = false
  loading.value = true
  const [err, res] = await to(
    MpzjmatchAPI.getMpzjProductDetails({
      code: good.ID
    })
  )
  // const [strategyErr, strateRes] = await to(
  //   RequestAPI.getProductTemplateTree({
  //     code: good.finishedProductCode
  //   })
  // )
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
      MpzjmatchAPI.getDetails({
        matchId: route.query.matchId as any as number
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

    for (const item in res.data) {
      form[item] = res.data[item]
    }

    materials.value = res.data.matchSkuList
    crafts.value = res.data.matchCraftList
    loading.value = false

  }
}

init()
</script>
