<template>
  <qy-dialog
    title="报价单明细"
    :model-value="props.open"
    destroy-on-close
    draggable
    :layout="false"
    @opened="init"
    @closed="emit('close')"
    width="1500px"
    align-center
    append-to-body
  >
    <div class="flex items-center">
      <div class="w-1/2 flex items-center">
        公司标头：<el-input v-model="dept.deptName" style="width: 300px" />
      </div>
      <div class="w-1/2 flex items-center">
        公司介绍：<el-input
          v-model="dept.email"
          type="textarea"
          style="width: 300px"
        />
      </div>
    </div>
    <div class="my-2">
      <el-input
        v-model="tips"
        type="textarea"
        placeholder="请输入报价结果"
        class="h-[150px]"
      />
    </div>
    <div class="flex justify-end my-5">
      <!-- <el-button type="primary" @click="dialogOpen = true">录入报价单</el-button> -->
      <el-button type="danger" @click="delList">批量删除</el-button>
    </div>
    <el-table
      ref="multipleTableRef"
      :data="tableData"
      style="width: 100%"
      @selection-change="handleSelectionChange"
      border
    >
      <el-table-column type="selection" />
      <el-table-column label="商品名称" property="prod_name" />
      <el-table-column property="spec" label="规格" />
      <el-table-column property="priceNum" label="数量" width="80px" />
      <el-table-column property="mate" label="材质" />
      <el-table-column property="craft" label="工艺" />
      <el-table-column property="totalPrice" label="不含税价格（元）" />
      <el-table-column property="unitPrice" label="不含税单价/（元/个）" />
      <el-table-column property="totalPriceTax" label="含税价格（元）" />
      <el-table-column property="unitPriceTax" label="含税单价/（元/个）" />
      <cols />
    </el-table>
    <div class="mt-5 flex justify-center">
      <el-button type="primary" @click="dialogOpen2 = true" class="w-[200px]"
        >预览</el-button
      >
    </div>
    <qy-dialog
      title="录入报价单"
      :model-value="dialogOpen"
      destroy-on-close
      draggable
      @closed="dialogOpen = false"
      @cancel="
        () => {
          dialogOpen = false
          textarea = ''
        }
      "
      @confirm="save"
      align-center
      append-to-body
      width="800px"
    >
      <div class="flex justify-center">
        <div class="whitespace-nowrap h-[80px]">报价结果：</div>
        <el-input
          v-model="textarea"
          type="textarea"
          placeholder="请输入报价结果"
          class="h-[150px]"
        />
      </div>
    </qy-dialog>
    <Preview
      v-if="dialogOpen2"
      :data="tableData"
      :open="dialogOpen2"
      :dept="dept"
      :tips="tips"
      @close="dialogOpen2 = false"
    ></Preview>
    <edit
      v-if="dialogOpen3"
      :data="editData"
      :open="dialogOpen3"
      @close="dialogOpen3 = false"
      @save="saveRow"
    ></edit>
  </qy-dialog>
</template>
<script setup>
import { defineProps, defineEmits } from 'vue'
import user from '@/store/modules/user.js'
import Preview from './Preview.vue'
import { useHeight, useCol } from '@qiyin/hooks'
import edit from './edit.vue'
import { ElMessage } from 'element-plus'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  data: {
    type: Array,
    default: []
  },
  quote: {
    type: Object,
    default: null
  }
})
const tableData = ref([])
const selection = ref([])
const textarea = ref('')
const dialogOpen = ref(false)
const dialogOpen2 = ref(false)
const dialogOpen3 = ref(false)
const editIndex = ref()
const editData = ref()
const emit = defineEmits(['close'])
const tips =
  ref(`1、本报价函按我司常用的生产材料及生产工艺为标准，如果有样品做参考，请提供实物品或具体物料要求和数据给我们报价
2、我们公司支持 1688/淘宝/支付宝/微信/银行转账等多种支付方式
3、因原材料成本根据市场行情，报价有效期为 30 天，如果报价的价格时间比较久了，请联系我们客服更新报价
4、我们秉承客户至上，诚信为人的宗旨，绝不偷工减料，以次充好!`)
const dept = ref({
  deptName: '',
  email: ''
})
const init = () => {
  dept.value = user().dept
  console.log(props.data)
  let arr = props.data.filter((i) => i.flag && i.form)
  // parstString(arr);
  tableData.value = arr.map((i) => {
    return parsePriceSheet(i.quotateRes)
  })
  if (props.quote) {
    // console.log(props.quote, 333)
    tableData.value.push(...parseQuoteString(props.quote))
  }
}

const handleSelectionChange = (val) => {
  selection.value = val
}
const save = () => {
  if (textarea.value === '') return ElMessage.error('报价结果不能为空')
  let flag = parseQuoteString(textarea.value)

  if (flag) {
    tableData.value.push(...flag)
  } else {
    ElMessage.error('请输入正确的报价结果')
    return
  }
  dialogOpen.value = false
  textarea.value = ''
}
const delList = () => {
  selection.value.map((item) => {
    tableData.value = tableData.value.filter((i) => i.id != item.id)
  })
}
const { cols } = useCol(
  [
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          label: '编辑',
          function({ row }) {
            dialogOpen3.value = true

            editData.value = row
          }
        },
        {
          type: 'danger',
          label: '删除',
          function({ row }) {
            tableData.value = tableData.value.filter((i) => i.id != row.id)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationMaterials'
  }
)
const saveRow = (val) => {
  let index
  tableData.value.map((item, i) => {
    if (item.id === val.id) {
      index = i
    }
  })
  tableData.value[index] = val

  dialogOpen3.value = false
}
const parseQuoteString = (quote) => {
  const results = []

  // 从priceDetail中提取基本信息
  const str = quote.priceDetail
  const nameMatch = str.match(/^(.*?)\n/)
  const prodName = nameMatch ? nameMatch[1] : ''

  const mateMatch = str.match(/材质：(.*?)\n/)
  const mate = mateMatch ? mateMatch[1] : ''

  const craftMatch = str.match(/工艺：(.*?)\n/)
  const craft = craftMatch ? craftMatch[1] : ''

  // 检查是否存在eachSizePrice
  if (quote.eachSizePrice && quote.eachSizePrice.length > 0) {
    // 遍历eachSizePrice数组
    quote.eachSizePrice.forEach((item) => {
      // 只取到BA-SL之前的数据作为规格
      let spec = ''
      let priceNum = 1 // 默认数量为1

      for (const [key, value] of item) {
        if (key === 'BA-SL') {
          priceNum = value // BA-SL就是数量
          break
        }
        spec += `${value}*` // 拼接规格
      }
      spec = spec.slice(0, -1) // 去掉最后一个*

      const priceMatch = item.find((i) => i[0] === 'price')
      const noTaxPriceMatch = item.find((i) => i[0] === 'noTaxPrice')

      const totalPriceTax = priceMatch ? parseFloat(priceMatch[1]) : 0
      const totalPrice = noTaxPriceMatch ? parseFloat(noTaxPriceMatch[1]) : 0
      const unitPrice = priceNum ? (totalPrice / priceNum).toFixed(2) : '0.00'
      const unitPriceTax = priceNum
        ? (totalPriceTax / priceNum).toFixed(2)
        : '0.00'

      const result = {
        prod_name: prodName,
        mate: mate,
        craft: craft,
        spec: spec || '0', // 使用拼接的规格
        priceNum: priceNum,
        totalPriceTax: totalPriceTax,
        totalPrice: totalPrice,
        unitPrice: unitPrice,
        unitPriceTax: unitPriceTax,
        id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
      }

      results.push(result)
    })
  } else {
    // 处理没有eachSizePrice的情况
    const result = {
      prod_name: prodName,
      mate: mate,
      craft: craft,
      spec: '0', // 默认规格
      priceNum: 0,
      totalPriceTax: 0,
      totalPrice: 0,
      unitPrice: '0.00',
      unitPriceTax: '0.00',
      id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
    }
    results.push(result)
  }

  return results
}
const parsePriceSheet = (row) => {
  const result = {}
  let str = row.priceDetail
  // 提取材质
  const materialMatch = str.match(/材质：(.*?)\n/)
  if (materialMatch) {
    result.mate = materialMatch[1]
  }

  // 提取工艺
  const craftMatch = str.match(/工艺：(.*?)\n/)
  if (craftMatch) {
    result.craft = craftMatch[1]
  }

  // 提取规格
  const specMatch = str.match(/规格：(\d+\*\d+)厘米/)
  if (specMatch) {
    result.spec = specMatch[1]
  }

  // 提取数量
  const quantityMatch = str.match(/_(\d+)个/)
  if (quantityMatch) {
    result.priceNum = parseInt(quantityMatch[1])
  }

  row.eachSizePrice[row.eachSizePrice.length - 1].map((item) => {
    if (item[0] === 'price') {
      result.totalPrice = item[1]
    }
    if (item[0] === 'noTaxPrice') {
      result.totalPriceTax = item[1]
    }
  })

  // 提取商品名称
  const nameMatch = str.match(/^(.*?)\n/)
  if (nameMatch) {
    result.prod_name = nameMatch[1]
  }

  result.unitPrice = (
    Number(result.totalPrice) / Number(result.priceNum)
  ).toFixed(2)
  result.unitPriceTax = (
    Number(result.totalPriceTax) / Number(result.priceNum)
  ).toFixed(2)

  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
  result.id = id

  return result
}
</script>
<style>
.el-textarea__inner {
  height: 100%;
}
</style>
