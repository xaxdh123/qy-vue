<template>
  <div>
    <div class="el-descriptions__body">
      <table
        class="el-descriptions__table is-bordered"
        border="1"
        cellspacing="0"
        bordercolor="black"
      >
        <tbody>
          <shuxing />
        </tbody>
      </table>
    </div>
  </div>
</template>
<script setup lang="jsx">
import {
  getCraftItemValue,
  traverseProduct
} from '@qiyin/components/productPreview'
import { KEY_TYPE_ENUM } from '@qiyin/enum'
import { getAttrValue } from '@qiyin/components/productPreview/utils'
import { cloneDeep } from 'lodash-es'
import { nextTick, reactive } from 'vue'
const sameStyle =
  'el-descriptions__cell !text-[14px] !border !border-solid !border-slate-500 !px-2 !py-0 !leading-relaxed '
const widthTitle = ' w-[188px]'
const headerStyle = 'el-descriptions__label is-bordered-label ' + sameStyle
const contentStyle =
  'el-descriptions__content is-bordered-content !text-black ' + sameStyle
const props = defineProps({
  treeProd: {
    type: Array,
    default: []
  }
})

const emit = defineEmits(['changeName'])

function remarkFormatter(v, img = true) {
  if (!v) return
  const match = v.match(/(\[url\:([^\]]+)\])(.*)/)
  if (match) return match[img ? 2 : 3]
  return img ? null : v
}

function shuxing() {
  let list = []
  const data = cloneDeep(props.treeProd)

  const addExtra = (v) => {
    v.own_attr?.forEach((at) => {
      v.widget_list?.push(
        ...at.select_attr_list.map((a) => a.select_product_list).flat(1)
      )
      v.widget_list?.push(...at.select_product_list)
    })

    const c = v.craft_attr
      .map((craft) => {
        return craft.select_craft_list
      })
      .flat()
      .map((craft) => [
        ...craft.own_attr,
        ...craft.required_attr,
        ...craft.mate_attr
      ])
      .flat()
      .filter((attr) => attr.attr_type === KEY_TYPE_ENUM.FROM_PRODUCT)

    v.widget_list.push(...c.map((i) => i.select_product_list).flat())
    v.widget_list?.forEach((v) => addExtra(v))
  }
  data?.forEach((v) => addExtra(v))
  const colCount = (tree) => {
    let res = 0
    tree?.widget_list?.forEach((it) => (res = Math.max(res, colCount(it))))
    res += tree ? 1 : 0
    return res
  }
  const widgetLen = colCount(data[0])
  list.push(
    <tr>
      <td
        class={headerStyle + ' !text-center'}
        colspan={widgetLen}
        style="--el-descriptions-item-bordered-label-background:#f0f0f0;"
      >
        部件
      </td>
      <td class={headerStyle + ' !text-center'}>属性</td>
      <td class={headerStyle + ' !text-center'}>材质</td>
      <td class={headerStyle + ' !text-center'}>工艺</td>
    </tr>
  )
  loopAdd(data, [], list, widgetLen)
  return list
}

function loopAdd(widgetList, head, list, widgetLen) {
  const rowCount = (d) => d.widget_list?.reduce((a, c) => a + rowCount(c), 1)
  widgetList?.forEach((item2) => {
    head.push(
      <td
        class={headerStyle + ' !text-center'}
        rowspan={rowCount(item2)}
        style="--el-descriptions-item-bordered-label-background:#f0f0f0;"
      >
        {item2.prod_name}
      </td>
    )
    head = loopAdd(item2.widget_list, head, list, widgetLen - 1)
    if (widgetLen - 1 > 0) {
      head.push(
        <td
          class={
            '!text-[14px] !text-gray-800 !text-center !border !border-solid !border-slate-500 '
          }
          colspan={widgetLen - 1}
          style="--el-descriptions-item-bordered-label-background:#f0f0f0;"
        >
          {item2.prod_name}
        </td>
      )
    }
    head = addMateCraft(item2, head, list)
  })
  return head
}

function addMateCraft(item2, head, list) {
  const sizeValue = item2.own_attr
    .filter((v) => v.attr_type === KEY_TYPE_ENUM.INTEGER)
    .reduce((acc, cur) => {
      return {
        ...acc,
        [cur.attr_name]: cur.attr_value
      }
    }, {})

  const mateAttr = item2.mate_attr.reduce((acc, cur) => {
    return {
      ...acc,
      [cur.attr_name]: [
        cur.select_sku_list
          .map((v) => v.material_spu_name + ' - ' + v.material_sku_name)
          .join(','),
        cur.select_sku_list.map((v) => v.remark).join(',')
      ]
    }
  }, {})
  const craftAttr = item2.craft_attr
    .map((v) => v.select_craft_list)
    .flat(1)
    .filter((v) => v)
    .reduce((acc, cur) => {
      const attrs = cur.own_attr.concat(cur.required_attr).concat(cur.mate_attr)
      const atValue = attrs.reduce((acc2, cur2) => {
        const list = []
        traverseProduct(cur2, (val) => {
          const value = getAttrValue(val)
          if (value.value.length) {
            list.push(value.value.join(','))
          }
        })
        return {
          ...acc2,
          [cur2.attr_name]: list.length ? list.join(',') : cur2.attr_value
        }
      }, {})
      return {
        ...acc,
        [cur.effect_craft_name]: [
          attrs.length
            ? Object.entries(atValue)
                .map((v) => v[0] + ':' + v[1])
                .join(',')
            : '',
          cur.remark
        ]
      }
    }, {})

  list.push(
    <tr>
      {...head}
      <td class={contentStyle + ' !text-center'}>
        {Object.keys(sizeValue)?.length > 0
          ? Object.keys(sizeValue).join('*') +
            ':' +
            Object.values(sizeValue).join('*')
          : '-'}
      </td>
      <td class={contentStyle + ' !text-center'}>
        {Object.keys(mateAttr)?.length > 0
          ? Object.values(mateAttr)
              .map((v) => v[0])
              .join(',')
          : '-'}
      </td>
      <td class={contentStyle + ' !text-center'}>
        {Object.keys(craftAttr)?.length > 0
          ? Object.entries(craftAttr)
              .map((v) => (v[1][0] ? v[0] + '[' + v[1][0] + ']' : v[0]))
              .join(',')
          : '-'}
      </td>
    </tr>
  )
  head = []
  return head
}
</script>
