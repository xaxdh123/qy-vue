<template>
  <div class="h-full px-40 py-5">
    <router-link
      :to="{ name: 'CardList' }"
      class="hover:text-blue-500 transition-colors"
    >
      <el-icon :size="24" style="margin: auto">
        <Back />
      </el-icon>
      <span class="text-3xl">名片匹配</span>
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
          :model-value="form?.matchMpName"
        ></el-input>
        <el-button
          type="primary"
          @click="selectGoodDialog = true"
          :loading="loading"
          >选择货品</el-button
        >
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
              :data="crafts.filter((i) => i.attrs === null)"
            >
              <craft-cols />
            </qy-table>
            <qy-table
              :min-height="350"
              border
              :data="crafts.filter((i) => i.attrs !== null)"
            >
              <craft-attr-cols />
            </qy-table>
          </div>
        </div>
      </div>
    </div>
    <SelectCard
      :open="selectGoodDialog"
      @close="selectGoodDialog = false"
      @add="handleSelectGood"
    />
  </div>
</template>
<script setup lang="tsx" name="CardMatchAppend">
import { ref, reactive, computed } from 'vue'
import SelectCard from '@/components/SelectCard/index.vue'
import ProductFormula from './ProductFormula/index.vue'
import to from 'await-to-js'
import {
  MpzjmatchAPI,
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

const router = useRouter()
const route = useRoute()
const isEdit = computed(() => route.name === ROUTE_NAME_ENUM.DSGOODS_MATCH_EDIT)
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.DSGOODS_MATCH_DETAIL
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

useBottomBar(() => {
  return (
    detail.value && (
      <ElButton type="primary" onClick={submit} loading={submitLoading.value}>
        提交
      </ElButton>
    )
  )
}, { id: 'CardMatchAppend'})

const { cols: materialCols } = useCol([
  {
    label: '材质名称',
    prop: 'spu.materialSpuName'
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
  { label: '工艺名称', prop: 'craft.effectCraftName' },
  {
    label: '点三数据匹配属性',
    prop: 'attrs',
    width: 705,
    render(h, { row }) {
      const { cols } = useCol([
        {
          label: '属性',
          prop: 'limit.attrLimitDisplayValue',
          render(h, { row }) {
            return (
              <div
                class={
                  row.matchExtraAttrType === 2
                    ? 'line-through text-red-400'
                    : ''
                }
              >
                {row.limit.attrLimitDisplayValue}
              </div>
            )
          }
        },
        {
          label: '属性值',
          prop: 'limit.attrLimitDevelopValue'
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

      return (
        <ElTable data={row.attrs} border>
          <cols />
        </ElTable>
      )
    }
  }
])

const { cols: craftCols } = useCol([
  // {
  //   label: '工艺组',
  //   prop: 'craftAttr.attrName'
  // },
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
    MpzjmatchAPI.saveMpzjMatch({
      ...form,
      matchCraftList: getSubmitCraftList(),
      matchSkuList: materials.value.map((material) => ({
        matchProductSkuCode: material.sku.originMaterialSkuCode,
        matchProductSkuName: material.spu.materialSpuName,
        matchDiansanSkuName: material.matchDiansanSkuName
      }))
    })
  )
  if (!err) {
    ElMessage.success('保存名片匹配规则成功')
    useSubmit({ to: 'CardList' })
  }
  submitLoading.value = false
}

async function handleSelectGood([good]) {
  selectGoodDialog.value = false
  loading.value = true
  const [err, res] = await to(
    MpzjmatchAPI.getMpzjProductDetails({
      productID: good.ID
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

    materials.value = getMaterials(res.data.TypeList, matchCacheRes.data)
    crafts.value = getCrafts(
      [
        ...res.data.CraftList,
        ...res.data.ElementList.map((val) => ({
          Name: val.Name,
          GroupList:[],
          ElementList: [val]
        }))
      ],
      craftCacheRes.data
    )

    form.matchMpCode = res.data.ID
    form.matchMpName = res.data.Name
    ;(form.matchMpCateCode = good.ClassifyList[0].SecondLevel.ID),
      (form.matchMpCateName = good.ClassifyList[0].SecondLevel.Name),
      (form.elementList = JSON.stringify(res.data.ElementList))
    form.typeList = JSON.stringify(res.data.TypeList)
    form.craftIst = JSON.stringify(res.data.CraftList)
    form.sizeGroup = JSON.stringify(res.data.SizeGroup)
    form.remark = res.data.Remark
  }
  loading.value = false
}

function getMaterials(data, material) {
  return (
    data
      .map((item) => {
        return item?.List.map((val) => {
          const target = material.find((i) => i.specName.includes(val.Name))
          return {
            attr: data,
            matchDiansanSkuName: target?.specName ?? '',
            skuCode: target?.skuCode ?? '',
            sku: {
              materialSkuName: target?.skuName ?? '',
              originMaterialSkuCode: target?.skuCode ?? val.ID
            },
            spu: {
              materialSpuName: val.Name
            }
          }
        })
      })
      .flat(2) ?? []
  )
}


function filterValue(list) {
  let arr = list.map(val=>{
    
    // 全部为空
    if(!val.ElementList.length && !val?.GroupList.length){
      return{
        ...val
      }
    }else{
      let body = {
        ...val,
        ElementList:[]
      }
      if(val.ElementList.length){
        body.ElementList.push(...val.ElementList)
      }
      if(val?.GroupList.length){
        val.GroupList.forEach(item=>{
          body.ElementList.push(...item.ElementList)
        })
      }
      return body
    }
  })

  let data = []
  arr.forEach((item) => {
    if (!item.ElementList.length) {
      data.push({
        ...item
      })
    } else {
      item.ElementList.forEach((element) => {
        if (!element.OptionAttribute) {
          data.push({
            ElementList: [],
            Name: element.Name,
            ID: element.ID
          })
        }
      })

      // 筛选出没有可选项的值 有ElementList值 有一定有可选项
      let option = item.ElementList.filter(
        (val) => val.OptionAttribute !== null
      )
      if (option.length) {
        data.push({
          ...item,
          ElementList: [...option]
        })
      }
    }
  })

  return data
}

function getCrafts(craftAttrList, dsCrafts) {
  let craft = filterValue(craftAttrList)
  

  return (
    craft
      ?.map((attr) => {
        if (!attr.ElementList.length) {
          // 没有属性值 及没有ElementList
          const target = dsCrafts.find((i) => i.craftName.includes(attr.Name))

          return {
            attrs: null,
            craftAttr: {
              ...attr,
              attrName: attr.group,
              effectCraftName: attr.Name,
              effectCraftCode: attr.ID
            },
            craft: {
              ...attr,
              attrName: attr.group,
              effectCraftName: attr.Name,
              effectCraftCode: attr.ID
            },
            // attr,
            matchDiansanCraftName: target ? target.craftName : '',
            matchExtraAttrType: target ? +target.craftType : 0,
            dsCraftId: target ? target.craftId : ''
          }
        } else {
          let data = attr.ElementList

          const attrs =
            data
              .map((val) => {
                let option = [val.OptionAttribute?.OptionList]
                  .flat()
                  .filter((val) => !!val)

                return option.map((item) => {
                  const target = dsCrafts.find((i) =>
                    i.craftName.includes(item.Name)
                  )

                  return {
                    attr: {
                      attrName: target ? target.craftName : '',
                      effectCraftCode: item.ID
                    },
                    limit: {
                      attrLimitDisplayValue: val.Name,
                      attrLimitDevelopValue: item.Name
                    },
                    matchDiansanCraftName: target ? target.craftName : '',
                    matchExtraAttrType: target ? +target.craftType : 0,
                    dsCraftId: target ? target.craftId : '',
                    effectCraftName: attr.Name
                  }
                })
              })
              .flat() ?? []

          return {
            attrs,

            craftAttr: {
              ...attr,
              attrName: attr.Name,
              effectCraftName: attr.Name
            },
            craft: {
              ...attrs,
              attrName: attr.Name,
              effectCraftName: attr.Name
            }
          }
        }
      })
      .flat() ?? []
  )
}

function getSubmitCraftList() {
  const list = []
  for (const craft of crafts.value) {
    if (craft.attrs) {
      // 有属性
      list.push(
        ...craft.attrs.map((attr) => ({
          // matchSdCraftName: attr.effectCraftName,
          matchMpCraftCode: attr.attr.effectCraftCode,
          matchMpCraftName: attr.effectCraftName,
          matchDiansanCraftName: attr.matchDiansanCraftName,
          matchDiansanCraftId: attr.dsCraftId ? attr.dsCraftId : null,

          matchSdStandValue: attr.matchExtraAttrType,
          matchExtraAttrType: attr.matchExtraAttrType,

          matchMpAttrCode:
            attr.matchExtraAttrType === 2
              ? ''
              : attr.limit.attrLimitDisplayValue,
          matchMpAttrValueCode: attr.limit.attrLimitDevelopValue
        }))
      )
    } else {
      list.push({
        matchMpCraftCode: craft.craft.effectCraftCode,
        matchMpCraftName: craft.craft.effectCraftName,
        matchDiansanCraftName: craft.craft.matchDiansanCraftName,
        matchDiansanCraftId: craft.craft.dsCraftId
          ? craft.craft.dsCraftId
          : null,
        matchSdStandValue: craft.matchExtraAttrType,
        matchExtraAttrType: craft.matchExtraAttrType
      })
    }
  }

  return list
}
</script>
