<template>
  <div class="h-full px-40 py-5">
    <router-link
      :to="{ name: 'LabelGoodsList' }"
      class="hover:text-blue-500 transition-colors"
    >
      <el-icon :size="24" style="margin: auto">
        <Back />
      </el-icon>
      <span class="text-3xl">货品匹配</span>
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
          >选择货品</el-button
        >
      </div>
    </div>
    <div v-else>
      <div class="flex mt-8 space-x-3">
        <el-input
          class="!w-[300px]"
          readonly
          :model-value="detail.finishedProductName"
        ></el-input>
        <el-button
          type="primary"
          @click="selectGoodDialog = true"
          :loading="loading"
          >选择货品</el-button
        >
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
            <el-select class="w-7/12" v-model="form[attr.key]">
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
            >
              <craft-attr-cols />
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
</template>
<script setup lang="tsx" name="LabelGoodsMatch">
import { ref, reactive, computed } from 'vue'
import SelectGood from '@/components/SelectGood/index.vue'
import ProductFormula from './ProductFormula/index.vue'
import to from 'await-to-js'
import { DianSanAPI, MatchAPI, QuoteAPI, RequestAPI } from '@api/index'
import { useCol } from '@qiyin/hooks'
import { useBottomBar, afterSubmit } from '@/hooks'
import { ElButton, ElMessage, ElTable } from 'element-plus'
import { useRouter, useRoute } from 'vue-router'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import { KEY_TYPE_ENUM } from '@qiyin/enum'

const router = useRouter()
const route = useRoute()
const isEdit = computed(() => route.name === ROUTE_NAME_ENUM.GOODS_MATCH_EDIT)
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.GOODS_MATCH_DETAIL
)
const useSubmit = afterSubmit()

const loading = ref(false)
const selectGoodDialog = ref(false)
const detail = ref()
const spus = ref([])
const selectSpu = ref([])
const strategy = ref()
const submitLoading = ref(false)
const materials = ref([])
const crafts = ref([])
const matchCaches = ref(null)
const craftRes = ref([])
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

useBottomBar(() => {
  return (
    detail.value && (
      <ElButton type="primary" onClick={submit} loading={submitLoading.value}>
        提交
      </ElButton>
    )
  )
}, { id: 'LabelGoodsMatch'})

const { cols: materialCols } = useCol([
  {
    label: 'SPU名称',
    prop: 'spu.materialSpuName'
  },
  { label: 'SKU名称', prop: 'sku.materialSkuName' },
  {
    label: 'SKU编码',
    prop: 'sku.originMaterialSkuCode'
  },
  {
    label: '点三数据匹配字段名',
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
    label: '工艺组',
    prop: 'craftAttr.attrName'
  },
  { label: '工艺名称', prop: 'craft.effectCraftName' },
  {
    label: '工艺编码',
    prop: 'craft.effectCraftCode'
  },
  {
    label: '点三数据匹配属性',
    prop: 'attrs',
    width: 705,
    render(h, { row }) {
      const { cols } = useCol([
        {
          label: '属性值',
          prop: 'limit.attrLimitDisplayValue'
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
            }
          ]
        }
      ])

      return (
        <ElTable data={row.attrs} border>
          <cols />
        </ElTable>
      )
    }
  }
])

const { cols: craftCols } = useCol([
  {
    label: '工艺组',
    prop: 'craftAttr.attrName'
  },
  { label: '工艺名称', prop: 'craft.effectCraftName' },
  {
    label: '工艺编码',
    prop: 'craft.effectCraftCode'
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
      }
    ]
  }
])

async function submit() {
  submitLoading.value = true
  const [err, res] = await to(
    MatchAPI.saveProductMatch({
      ...form,
      matchDiansanCategory: selectSpu.value.join(','),
      matchCraftList: getSubmitCraftList(),
      matchSkuList: materials.value.map((material) => ({
        matchProductSkuCode: material.sku.originMaterialSkuCode,
        matchProductSkuName: material.sku.materialSkuName,
        matchDiansanSkuName: material.matchDiansanSkuName
      })),
      matchQuoteCode: strategy.value.strategyGroupCode,
      matchQuoteName: strategy.value.strategyGroupName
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
      code: good.code
    })
  )
  const [strategyErr, strateRes] = await to(
    RequestAPI.getProductTemplateTree({
      code: good.code
    })
  )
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
  if (!strategyErr) {
    strategy.value = strateRes.data
  }

  if (!err && !matchCacheErr) {
    matchCaches.value = matchCacheRes.data
    craftRes.value = craftCacheRes.data

    detail.value = res.data
    materials.value =
      res.data.materialAttrList
        ?.map((attr) => {
          return attr.spuVoList.map((spu) => {
            return spu.selectSkus.map((sku) => {
              const target = matchCacheRes.data.find((i) =>
                i.specName.includes(sku.materialSkuName)
              )
              return {
                sku,
                spu,
                matchDiansanSkuName: target?.specName ?? ''
              }
            })
          })
        })
        .flat(2) ?? []

    crafts.value = getCrafts(res.data.craftAttrList, craftCacheRes.data)
    console.log(crafts.value);
    
    form.matchProductCode = res.data.finishedProductCode
    form.matchProductName = res.data.finishedProductName
    setMatchDefaultAttr(res.data.proprietaryAttrList)
  }
  loading.value = false
}

function setMatchDefaultAttr(attrList) {
  const setMatch = (attrName, key) => {
    const index = attrList.findIndex((attr) => attr.attrName.includes(attrName))
    if (index > -1) form[key] = attrList[index].attrCode
  }
  matchAttrs.value.forEach((attr) => setMatch(attr.searchKey, attr.key))
}

function getCrafts(craftAttrList, dsCrafts) {
  return (
    craftAttrList
      ?.map((attr) => {
        return attr.craftVoList.map((craft) => {
          const craftAttrs = [
            craft.materialCraftAttrRels,
            craft.proprietaryCraftAttrRels,
            [craft.requiredAttrRel]
          ]
            .flat()
            .filter(Boolean)
            .filter(
              (attr) =>
                ![KEY_TYPE_ENUM.INTEGER, KEY_TYPE_ENUM.TEXT].includes(
                  attr.attrKeyType
                )
            )
          if (!craftAttrs.length) {
            const target = dsCrafts.find((i) =>
              i.craftName.includes(craft.effectCraftName)
            )
            return {
              attrs: null,
              craftAttr: attr,
              craft,
              matchDiansanCraftName: target ? target.craftName : '',
              matchExtraAttrType: target ? +target.craftType : 0,
              dsCraftId: target ? target.craftId : ''
            }
          } else {
            const attrs = craftAttrs[0].basicAttributeLimitList.map((limit) => {
              const target = dsCrafts.find((i) =>
                i.craftName.includes(limit.attrLimitDisplayValue)
              )
              return {
                attr,
                limit,
                matchDiansanCraftName: target ? target.craftName : '',
                matchExtraAttrType: target ? +target.craftType : 0,
                dsCraftId: target ? target.craftId : ''
              }
            })

            return {
              attrs,
              craftAttr: attr,
              craft
            }
          }
        })
      })
      .flat() ?? []
  )
}

function getSubmitCraftList() {
  const list = []
  for (const craft of crafts.value) {
    if (craft.attrs) {
      list.push(
        ...craft.attrs.map((attr) => ({
          matchProductCraftCode: craft.craft.effectCraftCode,
          matchProductCraftName: craft.craft.effectCraftName,
          matchDiansanCraftName: attr.matchDiansanCraftName,
          matchExtraAttrType: attr.matchExtraAttrType,
          productCraftAttrCode: attr.attr.attrCode,
          productCraftAttrValueCode: attr.limit.attrLimitDevelopValue,
          matchDiansanCraftId: attr.dsCraftId ? attr.dsCraftId : null
        }))
      )
    } else {
      list.push({
        matchProductCraftCode: craft.craft.effectCraftCode,
        matchProductCraftName: craft.craft.effectCraftName,
        matchDiansanCraftName: craft.matchDiansanCraftName,
        matchExtraAttrType: craft.matchExtraAttrType,
        matchDiansanCraftId: craft.dsCraftId ? craft.dsCraftId : null
      })
    }
  }

  return list
}
</script>
