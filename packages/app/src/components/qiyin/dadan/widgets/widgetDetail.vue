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

type AttrType = Required<ProduceFlowProductAttrsVo>

const props = defineProps({
  widget: {
    type: Object,
    default: () => ({})
  }
})

const tableRef = ref(null)

const mapping = inject('configMapping', {}) as Record<string, any>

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
  return (
    [
      [attrs.value, '属性'],
      [materials.value, '材质'],
      [crafts.value, '工艺']
    ] as const
  )
    .filter((attr) => attr[0].length)
    .map((attr) => {
      return {
        type: attr[1],
        content: getAttrContent(attr[0])
      }
    })
})
function getAttrValue(attr: ProduceFlowProductAttrsVo,tip = ['[ ',' ]']) {
  const parsedValue = JSON.parse(attr.flowProductSelectedAttrValue as string)
  let result = ''
  if (attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_CRAFT) {
    const targets = parsedValue.map(
      (value: any) =>
        //@ts-ignore
        attr.erpCraftList.find((i: any) => i.flowProdCraftId === value)
          .craftAttrName
    )
    result = targets.join(',')
  } else if (attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_MK) {
    result = parsedValue.map((i: any) => i.material_sku_name).join(',')
  } else if (attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.SINGLE_LIST) {
    result = parsedValue.map((i: any) => i.attr_limit_display_value).join(',')
  } else if (attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_ATTRS) {
    result =parsedValue.map(
      (value: any) => { //@ts-ignore
        let attr1 = attr.erpAttrsList.find((i: any) => i.productAttrId === value);
        return  attr1.flowProductAttrName+':'+getAttrValue(attr1,['','']);
      }
    ).join(tip[1]+','+ tip[0])
  } else {
    result = parsedValue[0] + mapping[attr.flowProductAttrUnit as string]
  }
  result = result ? result : '未选择'
  return tip[0]+result+tip[1];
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
    type: 'expand',
    render(h, { row }) {
      return (
        <div class="px-4">
          {row.type === '属性' ? (
            <AttrTable widget={props.widget as any} />
          ) : row.type === '材质' ? (
            <span>无</span>
          ) : (
            <CraftTable widget={props.widget as any} />
          )}
        </div>
      )
    }
  },
  {
    label: '类型',
    prop: 'type',
    width: 80
  },
  {
    label: '内容',
    prop: 'content'
  }
])

function AttrTable({ widget }: { widget: { erpAttrsList: AttrType[] } }) {
  const data = widget.erpAttrsList
    .filter(
      (attr) =>
        ![KEY_TYPE_ENUM.FROM_CRAFT, KEY_TYPE_ENUM.FROM_MK].includes(
          attr.flowProductAttrTypeFrom as KEY_TYPE_ENUM
        )
    )
    .map((attr) => {
      return {
        attrName: attr.flowProductAttrName,
        value: getAttrValue(attr)
      }
    })

  const { cols } = useCol([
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

function CraftTable({ widget }: { widget: ProduceFlowProductProdVo }) {
  const attrs = widget
    .erpAttrsList!.filter(
      (attr) => attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_CRAFT
    )
    .map((attr) => attr.erpCraftList)
    .flat(1)

  const data = attrs.map((i) => {
    return {
      attrName: (i as ProduceFlowProductCraftVo).craftAttrName,
      // @ts-ignore
      value: getAttrContent(i.erpAttrsList)
    }
  })

  const { cols } = useCol([
    {
      label: '工艺',
      prop: 'attrName',
      width: 120
    },
    {
      label: '内容',
      prop: 'value'
    }, {
      label: '备注',
      width: 120,
      prop: 'remark'
    }
  ])
  return (
    <ElTable border data={data}>
      <cols />
    </ElTable>
  )
}

defineExpose({
  setExpand,
  getSelections: () => tableRef.value?.getSelectionRows(),
  tt:'1'
})

function setExpand(status: boolean) {
  console.log('nihao');

  console.log(data.value,43);

  for (const widget of data.value) {


    tableRef.value?.toggleRowExpansion(widget, status)
  }
}


</script>
