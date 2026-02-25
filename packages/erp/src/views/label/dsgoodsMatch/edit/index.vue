<template>
  <div class="h-full px-40 py-5" v-if="!loading">
    <router-link
      :to="{ name: 'DSGoodsList' }"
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
          :model-value="form.matchSdName"
        ></el-input>
      </div>
      <div class="mt-6 grid grid-cols-2 gap-x-14 gap-y-5">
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

      <el-divider></el-divider>
      <div class="flex mt-8 space-x-3 items-center">
        <div>本地货品</div>
        <el-input
          class="!w-[300px]"
          readonly
          :model-value="mainOwnVo?.matchProductName"
        ></el-input>
        <el-button
          type="primary"
          :disabled="isDetail"
          @click="selectGoodLocalDialog = true"
          :loading="loadingLocal"
          >选择本地货品</el-button
        >
      </div>

      <div>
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
              <el-select class="w-7/12" v-model="mainOwnVo[attr.key]">
                <el-option
                  v-for="opt in detail?.proprietaryAttrList"
                  :key="opt.attrCode"
                  :label="`${opt.attrName} [${opt.attrCode}]`"
                  :value="opt.attrCode"
                >
                </el-option>
              </el-select>
            </div>
          </div>
        </div>
        <div class="mt-10">
          <div>
            <div class="text-lg font-bold">本地材质列表</div>
            <div class="mt-4">
              <qy-table :min-height="350" border :data="materialsLocal">
                <material-Local-cols />
              </qy-table>
            </div>
          </div>
        </div>
        <div class="mt-10">
          <div>
            <div class="text-lg font-bold">本地工艺列表</div>
            <div class="mt-4 space-y-4">
              <!-- <qy-table
                :min-height="350"
                border
                :data="craftsLocal.filter((i) => !i.attrs)"
              >
                <craft-Local-cols />
              </qy-table> -->
              <qy-table
                :min-height="350"
                border
                :data="craftsLocal"
                :span-method="
                  (row) => {
                    return spanMethod(
                      row,
                      ['effectCraftName', 'matchOwnCraftName'],
                      craftsLocal
                    )
                  }
                "
              >
                <craft-attr-Local-cols />
              </qy-table>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- <SelectGood
      :open="selectGoodDialog"
      @close="selectGoodDialog = false"
      @add="handleSelectGood"
    /> -->
    <SelectDSLocalGood
      v-if="selectGoodLocalDialog"
      :open="selectGoodLocalDialog"
      isAgain
      @close="selectGoodLocalDialog = false"
      @add="handleSelectGood"
    />
  </div>
  <div v-else>
    <el-skeleton :rows="17"></el-skeleton>
  </div>
</template>
<script setup lang="tsx" name="DSGoodsMatchEdit">
import { ref, reactive, computed, onActivated } from 'vue'
import SelectGood from '@/components/SelectGood/index.vue'

import SelectDSLocalGood from '@/components/SelectGood/index.vue'
import ProductFormula from './ProductFormula/index.vue'
import to from 'await-to-js'
import {
  DianSanAPI,
  MatchAPI,
  QuoteAPI,
  RequestAPI,
  SdmatchAPI
} from '@api/index'
import { useCol, useReload } from '@qiyin/hooks'
import { nestedWidgets, spanMethod } from '@qiyin/utils'
import { afterSubmit, useBottomBar } from '@/hooks'
import { ElButton, ElMessage } from 'element-plus'
import { useRouter, useRoute } from 'vue-router'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import { uniq, uniqBy } from 'lodash-es'
import { KEY_TYPE_ENUM } from '@qiyin/enum'
import { safeParse } from '@qiyin/components/productPreview'

const router = useRouter()
const route = useRoute()
const isEdit = computed(() => route.name === ROUTE_NAME_ENUM.DSGOODS_MATCH_EDIT)
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.DSGOODS_MATCH_DETAIL
)
const useSubmit = afterSubmit()

const loading = ref(true)
const loadingLocal = ref(false)
const selectGoodLocalDialog = ref(false)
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
const detailLocal = ref()

const materialsLocal = ref([])
const craftsLocal = ref([])

const allCraftOption = ref([])
const allMateOption = ref([])
const allCraftAttrOption = ref([])
const allCraftAttrValueOption = ref([])

const mainOwnVo = reactive({
  matchId: 0,
  matchSdCode: '',
  matchSdName: '',
  matchProductCode: '',
  isDel: 0,
  createTime: '',
  matchLengthAttrCode: '',
  matchWidthAttrCode: '',
  matchKindAttrCode: '',
  matchCountAttrCode: '',
  matchProductName: '',
  matchCraftList: [
    {
      matchId: 0,
      matchSd2000CraftName: '',
      matchExtraAttrType: 0,
      matchOwnCraftCode: '',
      matchOwnCraftName: '',
      matchSd2000StandValue: '',
      matchSd2000AttrCode: '',
      matchSd2000AttrValueCode: '',
      matchOwnAttrCode: '',
      matchOwnAttrValueCode: '',
      sortNo: 0
    }
  ],
  matchSkuList: [
    {
      matchId: 0,
      matchSd2000SkuName: '',
      matchOwnSkuCode: '',
      matchOwnSkuName: '',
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

const form = reactive({
  matchId: 0,
  matchSdCode: '',
  matchSdName: '',
  matchDiansanCategoryIds: '',
  productUiPropertys: '',
  papers: '',
  crafts: '',
  sizes: '',
  hierarchyPropertyItems: '',
  remark: '',
  sortNo: 0,
  curStatus: 0,
  isDel: 0,
  updateVersion: 0,
  createTime: '',
  matchCraftList: [
    {
      matchId: 0,
      matchSdCraftName: '',
      matchDiansanCraftName: '',
      matchDiansanCraftId: 0,
      matchSdStandValue: '',
      matchExtraAttrType: 0,
      matchSdAttrCode: '',
      matchSdAttrValueCode: '',
      sortNo: 0
    }
  ],
  matchSkuList: [
    {
      matchId: 0,
      matchProductSkuName: '',
      matchDiansanSkuId: 0,
      matchDiansanSkuName: '',
      sortNo: 0
    }
  ]
})

useBottomBar((h) => {
  return (
    isEdit.value && (
      <ElButton type="primary" onClick={submit} loading={submitLoading.value}>
        提交
      </ElButton>
    )
  )
}, { id: 'DSGoodsMatchEdit'})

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
  { label: '工艺名称', prop: 'matchSdCraftName' },
  {
    label: '属性',
    prop: 'matchSdAttrCode',
    render(h, { row }) {
      return (
        <div
          class={
            row.matchExtraAttrType === 2 ? 'line-through text-red-400' : ''
          }
        >
          {row.matchSdAttrCode ? row.matchSdAttrCode : '-'}
        </div>
      )
    }
  },
  {
    label: '属性值',
    prop: 'matchSdAttrValueCode',
    render(h, { row }) {
      return (
        <div>{row?.matchSdAttrValueCode ? row?.matchSdAttrValueCode : '-'}</div>
      )
    }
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

const { cols: materialLocalCols } = useCol([
  {
    label: '盛大材质名称',
    prop: 'spu.materialSpuName'
  },
  {
    label: '本地材质匹配字段名',
    prop: 'matchOwnSkuName',
    type: isDetail.value ? null : 'edit-autocomplete',
    autocompleteOptions: computed(() => {
      return Object.values(allMateOption.value ?? {}).map((value: any) => ({
        value: value.attrLimitDisplayValue
      }))
    })
    // onSelect(props, val) {
    //   const item = allLocalMate.value.find((i) => i.materialSkuName === val)
    //   props.row.matchOwnSkuCode = +item.originMaterialSkuCode
    // }
  }
])

const { cols: craftAttrLocalCols } = useCol([
  // {
  //   label: '盛大工艺组',
  //   prop: 'group'
  // },
  {
    label: '盛大工艺名称',
    prop: 'effectCraftName'
  },
  {
    label: '本地工艺名称',
    prop: 'matchOwnCraftName',
    type: isDetail.value ? null : 'edit-autocomplete',
    autocompleteOptions: computed(() => {
      return Object.values(allCraftOption.value ?? {}).map((value: any) => ({
        value: value.effectCraftName
      }))
    })
  },
  {
    label: '盛大属性',
    prop: 'attrLimitDisplayValue',
    render(h, { row }) {
      return (
        <div>
          {row?.attrLimitDisplayValue ? row?.attrLimitDisplayValue : '-'}
        </div>
      )
    }
  },
  {
    label: '本地属性',
    prop: 'matchOwnAttrCode',
    type: isDetail.value ? null : 'edit-autocomplete',
    autocompleteOptions: computed(() => {
      return Object.values(allCraftAttrOption.value ?? {}).map((value) => ({
        value: value.attrName
      }))
    }),
    onSelect(props, val) {
      const item = allCraftAttrOption.value.find((i) => i.attrName === val)
      props.row.matchOwnAttrCode = item.attrName
    }
  },
  {
    label: '盛大属性值',
    prop: 'attrLimitDevelopValue',
    render(h, { row }) {
      return (
        <div>
          {row?.attrLimitDevelopValue ? row?.attrLimitDevelopValue : '-'}
        </div>
      )
    }
  },
  {
    label: '本地属性值',
    prop: 'matchOwnAttrValueCode',
    type: isDetail.value ? null : 'edit-autocomplete',
    autocompleteOptions: computed(() => {
      return Object.values(allCraftAttrValueOption.value ?? {}).map(
        (value) => ({
          value: value.attrLimitDisplayValue
        })
      )
    }),
    onSelect(props, val) {
      const item = allCraftAttrValueOption.value.find(
        (i) => i.attrLimitDisplayValue === val
      )
      props.row.matchOwnAttrValueCode = item.attrLimitDisplayValue
    }
  },
  {
    label: '属性类型',
    prop: 'matchExtraAttrType',
    type: 'edit-select',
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

const { cols: craftLocalCols } = useCol([
  // {
  //   label: '盛大工艺组',
  //   prop: 'craftAttr.attrName'
  // },
  {
    label: '盛大工艺名称',
    prop: 'craftAttr.effectCraftName'
  },
  {
    label: '本地工艺名称',
    prop: 'matchOwnCraftName',
    type: isDetail.value ? null : 'edit-autocomplete',
    autocompleteOptions: computed(() => {
      return Object.values(allCraftOption.value ?? {}).map((value) => ({
        value: value.effectCraftName
      }))
    }),
    onSelect(props, val) {
      const item = allCraftOption.value.find((i) => i.effectCraftName === val)
      props.row.matchOwnCraftName = item.effectCraftName
    }
  },
  {
    label: '属性类型',
    prop: 'matchExtraAttrType',
    type: 'edit-select',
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
    SdmatchAPI.updateProductMatch({
      ...form,
      ...detailRes.value,
      matchDiansanCategoryIds: selectSpu.value.join(','),
      matchId: detailRes.value.matchId,
      updateVersion: detailRes.value.updateVersion,
      matchDiansanCategory: selectSpu.value.join(','),
      matchCraftList: crafts.value.map((craft) => ({
        matchId: craft.matchId,
        matchSdCraftName: craft.matchSdCraftName,
        matchDiansanCraftName: craft.matchDiansanCraftName,
        matchDiansanCraftId: craft.matchDiansanCraftId,
        matchSdStandValue: craft?.matchSdStandValue,
        matchExtraAttrType: craft?.matchExtraAttrType,
        matchSdAttrCode:
          craft?.matchExtraAttrType === 2 ? '' : craft?.matchSdAttrCode,
        matchSdAttrValueCode: craft?.matchSdAttrValueCode,
        sortNo: craft?.sortNo
      })),
      matchSkuList: materials.value.map((material) => ({
        matchProductSkuCode: material.matchProductSkuCode,
        matchProductSkuName: material.matchProductSkuName,
        matchDiansanSkuName: material.matchDiansanSkuName
      })),
      mainOwnVo: {
        ...mainOwnVo,
        matchSdCode: form.matchSdCode,
        matchSdName: form.matchSdName,
        matchProductCode: mainOwnVo.matchProductCode,
        matchCraftList: craftsLocal.value.map((val) => ({
          ...val,
          matchSd2000CraftName: val.effectCraftName,
          matchOwnCraftName: val.matchOwnCraftName,
          matchOwnSkuName: val.matchOwnSkuName,
          matchSd2000StandValue: '',
          matchExtraAttrType: val.matchExtraAttrType,
          matchOwnCraftCode: val?.effectCraftCode,
          matchOwnAttrCode: val.matchOwnAttrCode,
          matchOwnAttrValueCode: val.matchOwnAttrValueCode,

          matchSd2000AttrCode: val.attrLimitDisplayValue,
          matchSd2000AttrValueCode: val.attrLimitDevelopValue
        })),
        matchSkuList: materialsLocal.value.map((material) => ({
          ...material,
          matchOwnSkuCode: material?.originMaterialSkuCode,
          matchOwnSkuName: material?.matchOwnSkuName,
          matchSd2000SkuName: material?.spu?.materialSpuName
        }))
      }
    })
  )
  if (!err) {
    ElMessage.success('保存货品匹配规则成功')
    useSubmit({ to: 'DSGoodsList' })
  }

  submitLoading.value = false
}

async function getProductLocal(data: any[]) {
  let retAttr = {
    [KEY_TYPE_ENUM.FROM_MK]: [],
    [KEY_TYPE_ENUM.FROM_CRAFT]: []
  }
  let ret = {
    [KEY_TYPE_ENUM.FROM_MK]: [],
    [KEY_TYPE_ENUM.FROM_CRAFT]: []
  }
  function trans(widget) {
    const attrs = [
      ...(widget?.craftAttrList ?? []),
      ...(widget?.materialAttrList ?? []),
      ...(widget?.proprietaryAttrList ?? [])
    ]

    from(attrs)

    if (widget.widgetList.length) {
      widget.widgetList.forEach((val) => {
        trans(val)
      })
    }
  }

  function from(attrItemList) {
    
    attrItemList.forEach((attrItem) => {
      if (
        [KEY_TYPE_ENUM.FROM_MK, KEY_TYPE_ENUM.FROM_CRAFT].includes(
          attrItem.attrKeyType
        )
      ) {
        if (
          attrItem.attrKeyType === KEY_TYPE_ENUM.FROM_MK ||
          (attrItem.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT &&
            attrItem.craftVoList.length)
        ) {
          retAttr[attrItem.attrKeyType].push(attrItem)

          // 来源工艺属性的属性值来源于产品
          attrItem?.craftVoList?.forEach((iitem) => {
            getCraftAttrValue([
              ...safeParse(iitem?.proprietaryCraftAttrRels),
              ...safeParse(iitem?.effectCraftMutexRels),
              ...safeParse(attrItem?.basicAttributeLimitList)
            ])
            from([...safeParse(iitem?.proprietaryCraftAttrRels)])
          })
        }
      }

      from([
            ...safeParse(attrItem?.proprietaryCraftAttrRels),
            ...safeParse(attrItem?.effectCraftMutexRels),
            ...safeParse(attrItem?.basicAttributeLimitList)
          ])

      if (attrItem?.productVoList?.length) {
        attrItem?.productVoList?.forEach((prod) => trans(prod))
      }

      if (attrItem?.attrList?.length) {
        from(attrItem?.attrList)
      }
      if (attrItem?.craftAttrList?.length) {
        from(attrItem?.craftAttrList)
      }
      // trans()
    })
  }

  function getCraftAttrValue(data) {
    allCraftAttrValueOption.value.push(
      ...data.map((val) => val.basicAttributeLimitList).flat(2)
    )
    allCraftAttrValueOption.value = uniqBy(
      allCraftAttrValueOption.value.filter((val) => val),'attrLimitDevelopValue'
    )
  }

  trans(data[0])

  allMateOption.value = uniq(
    retAttr[KEY_TYPE_ENUM.FROM_MK]
      .map((val) => val.basicAttributeLimitList)
      .flat(2)
  )
  

  allCraftOption.value = uniqBy(
    retAttr[KEY_TYPE_ENUM.FROM_CRAFT].map((val) => val.craftVoList).flat(2),'effectCraftCode'
  )
  

  allCraftAttrOption.value = retAttr[KEY_TYPE_ENUM.FROM_CRAFT]

  allCraftAttrValueOption.value.push(
      ...allCraftAttrOption.value.map((val) => val.basicAttributeLimitList).flat(2)
    )
    
    allCraftAttrValueOption.value = uniqBy(
      allCraftAttrValueOption.value.filter((val) => val),'attrLimitDevelopValue'
    )
}

function getMaterials() {
  return materialsLocal.value.map((val) => {
    return {
      ...val,
      matchOwnSkuName: allMateOption.value.find((va) =>
        va.attrLimitDisplayValue.includes(val.matchOwnSkuName)
      )?.attrLimitDisplayValue
    }
  })
}

function getCraftsLocal() {
  let craft = craftsLocal.value.map((val) => {
    return {
      ...val,
      matchDiansanCraftName: allCraftOption.value.find((va) =>
        va.effectCraftName.includes(val.effectCraftName)
      )?.effectCraftName,
      matchOwnCraftName: allCraftOption.value.find((va) =>
        va.effectCraftName.includes(val.effectCraftName)
      )?.effectCraftName,
      matchOwnAttrCode: allCraftAttrOption.value.find((va) =>
        va.attrName.includes(val.attrLimitDisplayValue)
      )?.attrName,
      matchOwnAttrValueCode: allCraftAttrValueOption.value.find((va) =>
        va?.attrLimitDisplayValue.includes(val.attrLimitDevelopValue)
      )?.attrLimitDisplayValue
    }
  })

  return craft
}

async function handleSelectGood([good], isFirst = false) {
  selectGoodLocalDialog.value = false
  loading.value = true
  const [err, res] = await to(
    QuoteAPI.getProductDetails({
      code: good.code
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
  // if (!strategyErr) {
  //   strategy.value = strateRes.data
  // }
  if (!err) {
    detail.value = res.data
    mainOwnVo.matchProductCode = res.data.finishedProductCode
    mainOwnVo.matchProductName = res.data.finishedProductName
    setMatchDefaultAttr(res.data.proprietaryAttrList)

    getProductLocal([res.data])

    if (!isFirst) {
      craftsLocal.value = getCraftsLocal()

      materialsLocal.value = getMaterials()
    }
  }
  loading.value = false
}

useReload('matchId', init)

function setMatchDefaultAttr(attrList) {
  const setMatch = (attrName, key) => {
    const index = attrList.findIndex((attr) => attr.attrName.includes(attrName))
    if (index > -1) mainOwnVo[key] = attrList[index].attrCode
  }
  matchAttrs.value.forEach((attr) => setMatch(attr.searchKey, attr.key))
}

async function init() {
  if (isDetail.value || isEdit.value) {
    const [err, res] = await to(
      SdmatchAPI.getDetails({
        matchId: route.query.matchId as any as number
        // matchDiansanCategory: ''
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

    handleSelectGood(
      [
        {
          code: res.data.mainOwnVo.matchProductCode
        }
      ],
      true
    )

    craftsLocal.value = res.data.mainOwnVo.matchCraftList.map((val) => {
      return {
        ...val,
        effectCraftName: val.matchSd2000CraftName,
        matchOwnCraftName: val.matchOwnCraftName,
        matchOwnSkuName: val.matchOwnSkuName,
        attrLimitDisplayValue: val.matchSd2000AttrCode,
        matchOwnAttrCode: val?.matchOwnAttrCode,
        attrLimitDevelopValue: val?.matchSd2000AttrValueCode
      }
    })

    materialsLocal.value = res.data.mainOwnVo.matchSkuList.map((val) => ({
      ...val,
      spu: {
        materialSpuName: val.matchSd2000SkuName
      },
      originMaterialSkuCode: val.matchOwnSkuCode,
      matchOwnSkuName: val.matchOwnSkuName
    }))

    mainOwnVo.matchId = res.data.mainOwnVo.matchId

    const [spuErr, spuRes] = await to(RequestAPI.getSpus())
    if (!spuErr) {
      spus.value = spuRes.data
    }
    materials.value = res.data.matchSkuList
    crafts.value = res.data.matchCraftList
    ;(form.matchSdCode = res.data.matchSdCode),
      (form.matchSdName = res.data.matchSdName),
      (loading.value = false)
    selectSpu.value = res.data.matchDiansanCategoryIds
      ? res.data.matchDiansanCategoryIds.split(',')
      : []
  }
}

init()
</script>
