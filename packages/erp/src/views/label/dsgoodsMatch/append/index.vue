<template>
  <div class="h-full px-40 py-5">
    <router-link
      :to="{ name: 'DSGoodsList' }"
      class="hover:text-blue-500 transition-colors"
    >
      <el-icon :size="24" style="margin: auto">
        <Back />
      </el-icon>
      <span class="text-3xl">盛大货品匹配</span>
    </router-link>
    <div v-if="!detail" class="mt-[200px] w-5/12 mx-auto">
      <div>
        <el-alert
          :closable="false"
          title="目前只支持无部件的货品"
          type="warning"
          show-icon
        />
      </div>
      <div class="items-center flex justify-center mt-6">
        <el-input class="mr-4" readonly></el-input>
        <el-button
          type="primary"
          @click="selectGoodDialog = true"
          :loading="loading"
          >选择盛大货品</el-button
        >
      </div>
    </div>
    <div v-else>
      <div class="flex mt-8 space-x-3 items-center">
        <div>盛大货品</div>
        <el-input
          class="!w-[300px]"
          readonly
          :model-value="form?.matchSdName"
        ></el-input>
        <el-button
          type="primary"
          @click="selectGoodDialog = true"
          :loading="loading"
          >选择货品</el-button
        >
      </div>
      <el-divider></el-divider>
      <div>
        <div class="mt-6 grid grid-cols-2 gap-x-14 gap-y-5">
          <div class="flex justify-between items-center">
            <span class="text-sm">匹配点三SPU列表</span>
            <el-select filterable v-model="selectSpu" multiple class="w-7/12">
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
            <div class="text-lg font-bold">盛大材质列表</div>
            <div class="mt-4">
              <qy-table :min-height="350" border :data="materials">
                <material-cols />
              </qy-table>
            </div>
          </div>
        </div>
        <div class="mt-10">
          <div>
            <div class="text-lg font-bold">盛大工艺列表</div>
            <div class="mt-4 space-y-4">
              <qy-table
                :min-height="350"
                border
                :data="crafts.filter((i) => !i.attrs)"
              >
                <craft-cols />
              </qy-table>
              <qy-table
                :min-height="350"
                border
                :data="crafts.filter((i) => i.attrs)"
                :span-method="
                  (row) => {
                    return spanMethod(
                      row,
                      ['group', 'effectCraftName', 'matchOwnCraftName'],
                      crafts.filter((i) => i.attrs)
                    )
                  }
                "
              >
                <craft-attr-cols />
              </qy-table>
            </div>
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
                  v-for="opt in detailLocal?.proprietaryAttrList"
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
              <qy-table
                :min-height="350"
                border
                :data="craftsLocal.filter((i) => !i.attrs)"
              >
                <craft-Local-cols />
              </qy-table>
              <qy-table
                :min-height="350"
                border
                :data="craftsLocal.filter((i) => i.attrs)"
                :span-method="
                  (row) => {
                    return spanMethod(
                      row,
                      ['group', 'effectCraftName', 'matchOwnCraftName'],
                      craftsLocal.filter((i) => i.attrs)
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

    <SelectDSGood
      v-if="selectGoodDialog"
      :open="selectGoodDialog"
      @close="selectGoodDialog = false"
      @add="handleSelectGood"
    />

    <SelectDSLocalGood
      v-if="selectGoodLocalDialog"
      isAgain
      :open="selectGoodLocalDialog"
      @close="selectGoodLocalDialog = false"
      @add="handleSelectLocalGood"
    />
  </div>
</template>
<script setup lang="tsx" name="DSGoodsMatch">
import { ref, reactive, computed } from 'vue'
import SelectDSGood from '@/components/SelectDSGood/index.vue'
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
import { useCol } from '@qiyin/hooks'
import { useBottomBar, afterSubmit } from '@/hooks'
import { ElButton, ElMessage, ElTable } from 'element-plus'
import { useRouter, useRoute } from 'vue-router'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import { KEY_TYPE_ENUM } from '@qiyin/enum'
import { uniqBy, uniq } from 'lodash-es'
import { nestedWidgets, spanMethod } from '@qiyin/utils'
import { safeParse } from '@qiyin/components/productPreview'

const router = useRouter()
const route = useRoute()
const isEdit = computed(() => route.name === ROUTE_NAME_ENUM.DSGOODS_MATCH_EDIT)
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.DSGOODS_MATCH_DETAIL
)
const useSubmit = afterSubmit()

const SelectDSAddMatchDialog = ref(false)

const spus = ref([])
const selectSpu = ref([])
const loading = ref(false)
const selectGoodDialog = ref(false)
const detail = ref()
const strategy = ref()
const submitLoading = ref(false)
const materials = ref([])
const crafts = ref([])
const matchCaches = ref(null)
const craftRes = ref([])

const loadingLocal = ref(false)
const selectGoodLocalDialog = ref(false)
const detailLocal = ref()
const materialsLocal = ref([])
const craftsLocal = ref([])

const allCraftOption = ref([])
const allMateOption = ref([])
const allCraftAttrOption = ref([])
const allCraftAttrValueOption = ref([])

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
  matchProductName: '',
  matchProductCode: '',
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

const mainOwnVo = reactive({
  matchId: 0,
  matchSdCode: '',
  matchSdName: '',
  isDel: 0,
  createTime: '',
  matchLengthAttrCode: '',
  matchWidthAttrCode: '',
  matchKindAttrCode: '',
  matchCountAttrCode: '',
  matchProductName: '',
  matchProductCode: '',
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

const allMatch = ref([])

useBottomBar(
  () => {
    return (
      detail.value && (
        <ElButton type="primary" onClick={submit} loading={submitLoading.value}>
          提交
        </ElButton>
      )
    )
  },
  { id: 'DSGoodsMatch' }
)

const { cols: materialCols } = useCol([
  {
    label: '盛大材质名称',
    prop: 'spu.materialSpuName'
  },
  {
    label: ' 点三材质匹配字段名',
    prop: 'matchDiansanSkuName',
    type: isDetail.value ? null : 'edit-autocomplete',
    autocompleteOptions: computed(() => {
      return Object.values(matchCaches.value ?? {}).map((value: any) => ({
        value: value.specName
      }))
    })
  }
])

const { cols: craftAttrCols } = useCol([
  {
    label: '盛大工艺组',
    prop: 'group'
  },
  { label: '盛大工艺名称', prop: 'effectCraftName' },
  {
    label: '属性',
    prop: 'attrLimitDisplayValue',
    render(h, { row }) {
      return (
        <div
          class={
            row.matchExtraAttrType === 2 ? 'line-through text-red-400' : ''
          }
        >
          {row.attrLimitDisplayValue}
        </div>
      )
    }
  },
  {
    label: '属性值',
    prop: 'attrLimitDevelopValue'
  },
  {
    label: '匹配字段名',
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
      props.row.dsCraftId = item.craftId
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

const { cols: craftCols } = useCol([
  {
    label: '盛大工艺组',
    prop: 'craftAttr.attrName'
  },
  { label: '盛大工艺名称', prop: 'craft.effectCraftName' },
  {
    label: ' 点三数据匹配字段名',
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
      props.row.dsCraftId = item.craftId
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
  {
    label: '盛大工艺组',
    prop: 'group'
  },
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
  { label: '盛大属性', prop: 'attrLimitDisplayValue' },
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
    prop: 'attrLimitDevelopValue'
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
  }
])

const { cols: craftLocalCols } = useCol([
  {
    label: '盛大工艺组',
    prop: 'craftAttr.attrName'
  },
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
  if (mainOwnVo.matchProductCode === '') {
    return ElMessage.warning('请选择本地货品')
  }
  submitLoading.value = true
  const [err, res] = await to(
    SdmatchAPI.saveSdMatch({
      ...form,
      matchDiansanCategoryIds: selectSpu.value.join(','),
      matchCraftList: getSubmitCraftList(),
      matchSkuList: materials.value.map((material) => ({
        matchProductSkuCode: material.sku.originMaterialSkuCode,
        matchProductSkuName: material.spu.materialSpuName,
        matchDiansanSkuName: material.matchDiansanSkuName
      })),
      mainOwnVo: {
        ...mainOwnVo,
        matchId: form.matchId,
        matchSdCode: form.matchSdCode,
        matchSdName: form.matchSdName,
        matchProductCode: mainOwnVo.matchProductCode,
        matchCraftList: getSubmitCraftListLocal(),
        matchSkuList: materialsLocal.value.map((material) => ({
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

async function handleSelectGood(good) {
  selectGoodDialog.value = false
  loading.value = true
  const [err, res] = await to(
    SdmatchAPI.getSdProduct({
      code: good.id
    })
  )
  form.matchSdCode = good.id
  form.matchSdName = good.name

  const [craftErr, craftCacheRes] = await to(
    DianSanAPI.getDsCraftList({ page: 1 })
  )
  const [spuErr, spuRes] = await to(RequestAPI.getSpus())
  const [matchCacheErr, matchCacheRes] = await to(
    DianSanAPI.getDsSkuList({ page: 1 })
  )
  if (!spuErr) {
    spus.value = spuRes.data
  }
  if (!err && !matchCacheErr) {
    matchCaches.value = matchCacheRes.data
    craftRes.value = craftCacheRes.data

    detail.value = res.data
    materials.value =
      res.data?.papers
        ?.map((attr) => {
          const target = matchCacheRes.data.find((i) =>
            i.specName.includes(attr.name)
          )
          console.log(target, 'target')

          return {
            attr,
            matchDiansanSkuName: target?.specName ?? '',
            skuCode: target?.skuCode ?? '',
            sku: {
              materialSkuName: target?.skuName ?? '',
              originMaterialSkuCode: target?.skuCode ?? ''
            },
            spu: {
              materialSpuName: attr.name
            }
          }
        })
        .flat(2) ?? []
    console.log(materials.value, 'materials.value')

    crafts.value = getCrafts(
      res.data.crafts,
      craftCacheRes.data,
      res.data.hierarchyPropertyItems
    )
    console.log(crafts.value, 'crafts.value')

    form.crafts = JSON.stringify(res.data.crafts)
    form.papers = JSON.stringify(res.data.papers)
    form.hierarchyPropertyItems = JSON.stringify(
      res.data.hierarchyPropertyItems
    )
    form.matchDiansanCategoryIds = JSON.stringify(
      res.data.matchDiansanCategoryIds
    )
    form.productUiPropertys = JSON.stringify(res.data.productUIPropertys)
    form.sizes = JSON.stringify(res.data.sizes)
  }
  loading.value = false
}

async function handleSelectDSAddMatch(good) {
  console.log(12312312)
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
      allCraftAttrValueOption.value.filter((val) => val),
      'attrLimitDevelopValue'
    )
  }

  trans(data[0])

  allMateOption.value = uniq(
    retAttr[KEY_TYPE_ENUM.FROM_MK]
      .map((val) => val.basicAttributeLimitList)
      .flat(2)
  )

  allCraftOption.value = uniqBy(
    retAttr[KEY_TYPE_ENUM.FROM_CRAFT].map((val) => val.craftVoList).flat(2),
    'effectCraftCode'
  )

  allCraftAttrOption.value = retAttr[KEY_TYPE_ENUM.FROM_CRAFT]

  allCraftAttrValueOption.value.push(
    ...allCraftAttrOption.value
      .map((val) => val.basicAttributeLimitList)
      .flat(2)
  )

  allCraftAttrValueOption.value = uniqBy(
    allCraftAttrValueOption.value.filter((val) => val),
    'attrLimitDevelopValue'
  )
}

async function handleSelectLocalGood([good]) {
  selectGoodLocalDialog.value = false
  const [errPro, res] = await to(
    QuoteAPI.getProductDetails({
      code: good.code
    })
  )

  mainOwnVo.matchProductCode = res.data.finishedProductCode
  mainOwnVo.matchProductName = res.data.finishedProductName

  getProductLocal([res.data])

  craftsLocal.value = getCraftsLocal()

  materialsLocal.value = getMaterials()

  detailLocal.value = res.data

  form.matchProductCode = res.data.finishedProductCode
  form.matchProductName = res.data.finishedProductName

  setMatchDefaultAttr(res.data.proprietaryAttrList)
  loadingLocal.value = false
}

function setMatchDefaultAttr(attrList) {
  const setMatch = (attrName, key) => {
    const index = attrList.findIndex((attr) => attr.attrName.includes(attrName))
    if (index > -1) mainOwnVo[key] = attrList[index].attrCode
  }
  matchAttrs.value.forEach((attr) => setMatch(attr.searchKey, attr.key))
}

function getCrafts(craftAttrList, dsCrafts, attrOption) {
  console.log(craftAttrList, 'craftAttrList')
  console.log(dsCrafts, 'dsCrafts')
  console.log(attrOption, 'attrOption')

  return (
    craftAttrList
      ?.map((attr) => {
        // 匹配值
        let attrMatch = []
        attr.parameters = [...attr.parameters, attr.parameter].filter(
          (val) => val
        )
        if (attr.parameters.length) {
          attr.parameters.forEach((el) => {
            attrMatch.push(attr.name + '.' + el.name)
          })
        }

        let option = []
        for (const item in attrOption) {
          if (attrMatch.includes(item)) {
            option.push(
              ...attrOption[item].map((val) => ({
                label: val,
                value: val,
                attr: item
              }))
            )
          }
        }

        if (!option.length) {
          // 没有有属性值
          const target = dsCrafts.find((i) => i.craftName.includes(attr.name))

          console.log(target, 'target2')

          if (attr.parameters.length) {
            attr.parameters?.forEach((v) => {
              allMatch.value.push({
                craft: attr.name,
                craftValue: attr.name + '.' + v.name,
                matchSd2000AttrCode: v.name,
                matchSd2000AttrValueCode:
                  detail.value.hierarchyPropertyItems[attr.name + '.' + v.name]
              })
            })
          }
          return {
            attrs: null,
            craftAttr: {
              ...attr,
              attrName: attr.group,
              effectCraftName: attr.name
            },
            craft: {
              ...attr,
              attrName: attr.group,
              effectCraftName: attr.name
            },
            matchDiansanCraftName: target ? target.craftName : '',
            matchExtraAttrType: target ? +target.craftType : 0,
            dsCraftId: target ? target.craftId : ''
          }
        } else {
          const attrs = option.map((val) => {
            const target = dsCrafts.find((i) => i.craftName.includes(val.value))
            console.log(target)

            if (attr.parameters.length) {
              attr.parameters?.forEach((v) => {
                allMatch.value.push({
                  craft: val.attr.split('.')[1],
                  craftValue: val.attr.split('.')[1] + '.' + v.name,
                  matchSd2000AttrCode: v.name,
                  matchSd2000AttrValueCode:
                    detail.value.hierarchyPropertyItems[
                      val.attr.split('.')[0] + '.' + v.name
                    ]
                })
              })
            }
            return {
              attrs: true,
              group: attr.group,
              effectCraftName: attr.name,
              attrName: target ? target.craftName : '',
              attrLimitDisplayValue: val.attr.split('.')[1],
              attrLimitDevelopValue: val.value,
              matchDiansanCraftName: target ? target.craftName : '',
              matchExtraAttrType: target ? +target.craftType : 0,
              dsCraftId: target ? target.craftId : ''
            }
          })
          return attrs
        }
      })
      .flat() ?? []
  )
}

function getMaterials() {
  return materials.value.map((val) => {
    return {
      ...val,
      matchOwnSkuName: allMateOption.value.find((va) =>
        va.attrLimitDisplayValue.includes(val.matchOwnSkuName)
      )?.attrLimitDisplayValue
    }
  })
}

function getCraftsLocal() {
  let craft = crafts.value.map((val) => {
    if (val.attrs) {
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
    } else {
      return {
        ...val,
        matchDiansanCraftName: allCraftOption.value.find((va) =>
          va.effectCraftName.includes(val.craftAttr.effectCraftName)
        )?.effectCraftName,
        matchOwnCraftName: allCraftOption.value.find((va) =>
          va.effectCraftName.includes(val.craftAttr.effectCraftName)
        )?.effectCraftName,

        matchOwnAttrCode: allCraftAttrOption.value.find((va) =>
          va?.attrName.includes(val.craftAttr.attrName)
        )?.attrName
      }
    }
  })

  return craft
}

function getSubmitCraftList() {
  const list = []

  for (const craft of crafts.value) {
    if (craft.attrs) {
      list.push({
        matchSdCraftName: craft.effectCraftName,
        matchDiansanCraftName: craft.matchDiansanCraftName,
        matchDiansanCraftId: craft.dsCraftId ? craft.dsCraftId : null,
        matchSdStandValue: craft.matchExtraAttrType,
        matchExtraAttrType: craft.matchExtraAttrType,
        matchSdAttrCode:
          craft.matchExtraAttrType === 2 ? '' : craft.attrLimitDisplayValue,
        matchSdAttrValueCode: craft.attrLimitDevelopValue
      })
    } else {
      list.push({
        matchSdCraftName: craft.craft.effectCraftName,
        matchDiansanCraftName: craft.matchDiansanCraftName,
        matchDiansanCraftId: craft.dsCraftId ? craft.dsCraftId : null,
        matchSdStandValue: craft.matchExtraAttrType,
        matchExtraAttrType: craft.matchExtraAttrType
      })
    }
  }

  return list
}

function getSubmitCraftListLocal() {
  if (!craftsLocal.value.length) return null
  allMatch.value = uniqBy(allMatch.value, 'craftValue')
  const list = []
  for (const craft of craftsLocal.value) {
    if (craft.attrs) {
      list.push({
        matchSd2000CraftName: craft.effectCraftName,
        matchOwnCraftName: craft.matchDiansanCraftName,
        matchSd2000StandValue: '',
        matchExtraAttrType: craft.matchExtraAttrType,
        matchOwnCraftCode: craft?.effectCraftCode,
        matchOwnAttrCode: craft.matchOwnAttrCode,
        matchOwnAttrValueCode: craft.matchOwnAttrValueCode,
        matchSd2000AttrCode: craft.attrLimitDisplayValue,
        matchSd2000AttrValueCode: craft.attrLimitDevelopValue
      })
    } else {
      list.push({
        matchOwnCraftName: craft.matchDiansanCraftName,
        matchSd2000CraftName: craft.craft.effectCraftName,
        matchOwnAttrCode: craft.matchOwnAttrCode,
        matchOwnAttrValueCode: '',
        matchExtraAttrType: craft.matchExtraAttrType,
        matchOwnCraftCode: craft.craft.effectCraftCode,
        matchSd2000StandValue: '',
        matchSd2000AttrCode: '',
        matchSd2000AttrValueCode: ''
      })
    }
  }

  return list.flat(1)
}
</script>
