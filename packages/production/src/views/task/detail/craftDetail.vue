<template>
  <div class="mt-4">
    <el-table
      height="100%"
      border
      ref="tableRef"
      :data="props.taskOrder.craftAttrList"
    >
      <cols />
    </el-table>
  </div>
</template>
<script setup lang="tsx">
import type { ProduceTaskOrderVo } from '@api/data-contracts'
import { useFormItem, useCol } from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import { KEY_TYPE_ENUM } from '@qiyin/enum'
import type {
  ProduceFlowProductAttrsVo,
  ProduceFlowProductCraftVo,
  ProduceFlowProductProdVo
} from '@api/data-contracts'
import { ElTag, ElTable } from 'element-plus'
import { getAttrValue } from '@qiyin/utils'

type PropTypes = {
  taskOrder: ProduceTaskOrderVo
}
type AttrType = Required<ProduceFlowProductAttrsVo>

const props = defineProps<PropTypes>()
const { mapping, getConfig } = useConfig(2)
getConfig()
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

function AttrTable({ erpAttrsList }) {
  const data = erpAttrsList
    .filter(
      (attr) =>
        ![KEY_TYPE_ENUM.FROM_CRAFT, KEY_TYPE_ENUM.FROM_MK].includes(
          attr.flowProductAttrTypeFrom as KEY_TYPE_ENUM
        )
    )
    .map((attr) => {
      return {
        attrName: attr.flowProductAttrName,
        value: getAttrValue(attr.flowProductAttrTypeFrom,attr),
        erpAttrsList: attr.erpAttrsList
      }
    })

  const { cols } = useCol([
    {
      type: 'expand',
      render(h, { row }) {
        return (
          <div>
            {row.erpAttrsList && (
              <AttrTable erpAttrsList={row.erpAttrsList}></AttrTable>
            )}
          </div>
        )
      }
    },
    {
      label: '属性名',
      prop: 'attrName',
      width: 80
    },
    {
      label: '内容',
      prop: 'value'
    }
  ])

  return (
    <ElTable border data={data}>
      <cols />
    </ElTable>
  )
}

const { cols } = useCol([
  {
    type: 'expand',
    render(h, { row }) {
      return (
        <AttrTable
          erpAttrsList={[...row.craftVo.erpAttrsList, ...row.prod.erpAttrsList]}
        ></AttrTable>
      )
    }
  },
  {
    label: '工艺名称',
    prop: 'craftVo.craftAttrName',
    width: 160,
  },
  {
    label: '工艺编码',
    prop: 'craftVo.craftAttrCode',
    width: 160,
  },
  {
    label: '产品名称',
    prop: 'prod.flowProductName',
    width: 160,
  },
  {
    label: '产品编码',
    prop: 'prod.flowProductCode',
    width: 240,
  },
  {
    label: '属性内容',
    render(h, { row }) {
      return (
        <div>
          <div>
            <ElTag>工艺属性</ElTag>
            <span class="ml-1 text-xs">
              {getAttrContent(row.craftVo.erpAttrsList)}
            </span>
          </div>
          <div class="mt-1">
            <ElTag>产品属性</ElTag>
            <span class="ml-1 text-xs">
              {getAttrContent(row.prod.erpAttrsList)}
            </span>
          </div>
        </div>
      )
    }
  },
  {
    label: '工艺备注',
    prop: 'craftVo.craftAttrRemark',
    width: 250
  },
])
</script>
