<template>
  <el-table border ref="tableRef" :data="data">
    <cols />
  </el-table>
</template>
<script setup lang="tsx">
import { useCol } from '@qiyin/hooks'
import { KEY_TYPE_ENUM } from '@qiyin/enum'
import { computed, h, inject, ref, type ComputedRef } from 'vue'
import { ElTable, ElTableColumn } from 'element-plus'
import type {
  ProduceFlowProductAttrsVo,
  ProduceFlowProductCraftVo,
  ProduceFlowProductProdVo
} from '@api/data-contracts'
import { useConfig } from '@/hooks'
import { getAttrValue } from '@qiyin/utils'

type AttrType = Required<ProduceFlowProductAttrsVo>

const props = defineProps({
  widget: {
    type: Object,
    default: () => ({})
  }
})

const tableRef = ref(null)
const { mapping, getConfig } = useConfig(2)

getConfig()

const attrs = computed<AttrType[]>(() =>
  props.widget.erpAttrsList.filter(
    (attr: AttrType) =>
      ![KEY_TYPE_ENUM.FROM_CRAFT, KEY_TYPE_ENUM.FROM_MK].includes(
        attr.flowProductAttrTypeFrom as KEY_TYPE_ENUM
      )
  )
)

const materials = computed<AttrType[]>(() =>
  props.widget.erpAttrsList.filter(
    (attr: AttrType) => attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_MK
  )
)

const crafts = computed<AttrType[]>(() =>
  props.widget.erpAttrsList.filter(
    (attr: AttrType) =>
      attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_CRAFT
  )
)

const data = computed(() => {
  return [
    ...getAttr(attrs.value),
    ...getMateAttrs(materials.value),
    ...getCrafts(crafts.value)
  ]
})

function getAttr(attrs: AttrType[]) {
  return attrs.map((attr) => {
    return {
      type: '属性',
      attrName: attr.flowProductAttrName,
      value: getAttrValue(attr),
      remark: ''
    }
  })
}

function getMateAttrs(attrs: AttrType[]) {
  return attrs.map((attr) => {
    const [, image, remark] = remarkFormatter(
      JSON.parse(attr.flowProductSelectedAttrValue)[0].remark
    )
    return {
      type: '材质',
      attrName: attr.flowProductAttrName,
      value: getAttrValue(attr),
      remark,
      image
    }
  })
}

function getCrafts(attrs: AttrType[]) {
  return attrs
    .filter((i) => i.erpCraftList)
    .map((i) => i.erpCraftList)
    .flat(1)
    .map((attr) => {
      const [, image, remark] = remarkFormatter(attr.craftAttrRemark)
      
      return {
        type: '工艺',
        attrName: attr.craftAttrName,
        value: attr.erpAttrsList
          .map((i) => i.flowProductAttrName + ':' + getAttrValue(i))
          .join('；'),
        remark,
        image
      }
    })
}

function remarkFormatter(v) {
  if(!v) return [null,null,null] 
  const match = v.match(/(?:\[url\:(.*)?\])(.*)/)

  if (match) return match
  return [null, null, v]
}


function getAttrContent(attrs: AttrType[]) {
  return attrs
    .map((i) =>
      [KEY_TYPE_ENUM.FROM_MK, KEY_TYPE_ENUM.FROM_CRAFT].includes(
        i.flowProductAttrTypeFrom as KEY_TYPE_ENUM
      )
        ? getAttrValue(i)
        : `${i.flowProductAttrName}：${getAttrValue(i)}`
    )
    .join('；')
}

const { cols } = useCol([
  {
    label: '类型',
    prop: 'type',
    width: 80
  },
  {
    label: '名称',
    prop: 'attrName'
  },
  {
    label: '内容',
    prop: 'value'
  },
  {
    label: '备注',
    prop: 'remark'
  },
  {
    label: '图片',
    prop: 'image',
    type: 'image'
  }
])

defineExpose({
  setExpand,
  getSelections: () => tableRef.value?.getSelectionRows()
})

function setExpand(status: boolean) {
  for (const widget of data.value) {
    tableRef.value?.toggleRowExpansion(widget, status)
  }
}
</script>
