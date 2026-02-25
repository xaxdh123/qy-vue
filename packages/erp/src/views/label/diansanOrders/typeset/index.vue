<template>
  <el-dialog
    title="点三大版"
    @opened="getData"
    :model-value="props.open"
    align-center
    width="80vw"
    append-to-body
    @closed="emit('close')"
  >
    <div v-if="loading">
      <el-skeleton :rows="16"></el-skeleton>
    </div>
    <div v-else>
      <div
        v-if="errMsg"
        class="flex flex-col items-center border border-solid border-gray-300 py-10 rounded-sm"
      >
        <span
          class="icon-[iconamoon--cloud-error] text-red-300 mb-4 text-[8rem]"
          role="img"
          aria-hidden="true"
        ></span>
        <div class="text-[1.2rem] text-red-300">{{ errMsg }}</div>
      </div>
      <div v-else>
        <div
          class="text-2xl text-black font-bold mb-2 flex items-center space-x-2"
        >
          <span
            class="icon-[solar--info-square-broken] text-3xl"
            role="img"
            aria-hidden="true"
          ></span>
          <span> 大版信息 </span>
        </div>
        <el-descriptions border :column="3">
          <el-descriptions-item
            v-for="item in Object.entries(list)"
            label-class-name="w-[100px]"
            min-width="150px"
            :label="item[1].label"
            :span="item[1].span || 1"
          >
            <span style="word-break: break-word">
              {{
                item[1].formatter
                  ? item[1].formatter(data[item[0]])
                  : data[item[0]]
              }}
            </span>
          </el-descriptions-item>
        </el-descriptions>
        <div class="mt-4">
          <div
            class="text-2xl text-black font-bold mb-2 flex items-center space-x-2"
          >
            <span
              class="icon-[material-symbols--order-approve-outline] text-3xl"
              role="img"
              aria-hidden="true"
            ></span>
            <span> 关联订单 </span>
          </div>
          <qy-table border :data="data.orderRelList">
            <cols />
          </qy-table>
        </div>
      </div>
      <div class="flex mt-4 space-x-4 items-center">
        <div>
          <el-button
            plain
            type="primary"
            :loading="calcCostLoading"
            @click="calcCost"
          >
            <span
              class="icon-[material-symbols--calculate-outline] text-lg mr-1"
              role="img"
              aria-hidden="true"
            ></span>
            重新计算成本
          </el-button>
        </div>
        <div class="flex items-center bg-indigo-50 rounded px-4 py-1 space-x-2">
          <div>
            <span
              >原成本:
              <span class="text-indigo-500 font-bold text-lg">
                ￥{{ amountFormatter(props.orderProd.customCostAmount / 100) }}
              </span>
            </span>
          </div>
          <div class="flex items-center space-x-1">
            <span class="whitespace-nowrap">新成本: </span>
            <el-input size="small" v-model="costAmount"></el-input>
            <el-button
              text
              type="primary"
              :loading="submitLoading"
              @click="submit"
              >确认修改成本</el-button
            >
          </div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>
<script setup lang="jsx">
import to from 'await-to-js'
import { DianSanAPI, OrderAPI } from '@api/index'
import { ElMessage } from 'element-plus'
import { YYYYMMDD } from '@qiyin/utils'
import { useCol } from '@qiyin/hooks'
import { amountFormatter } from '@qiyin/utils'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  orderProd: {
    type: Object,
    default: null
  }
})
const emit = defineEmits(['close', 'success'])
const loading = ref(true)
const data = ref()
const costAmount = ref('')
const submitLoading = ref(false)
const calcCostLoading = ref(false)
const errMsg = ref()

const { cols } = useCol(
  [
    {
      label: '生产大单号',
      prop: 'produceTypesetNo'
    },
    {
      label: '订单编号',
      prop: 'orderNo'
    },
    {
      label: '订单文件名',
      prop: 'orderFileName'
    },
    {
      label: '设计编号',
      prop: 'designNo'
    },
    {
      label: '点三属性',
      prop: 'diansanCurprop',
      width: 400,
      render(h, { row }) {
        const prop = JSON.parse(row.diansanCurprop)
        return (
          <div class="grid grid-cols-2">
            {prop.cusProps
              ? Object.entries(prop.cusProps).map(([propName, propValue]) => {
                  return (
                    <div class="flex">
                      <div class="font-bold mr-2 whitespace-nowrap">
                        {propName}:
                      </div>
                      <div class="text-red-500">
                        {Array.isArray(propValue)
                          ? propValue.join(',')
                          : propValue}
                      </div>
                    </div>
                  )
                })
              : null}
          </div>
        )
      }
    },
    {
      label: '长',
      prop: 'prodLength'
    },
    {
      label: '宽',
      prop: 'prodWidth'
    },
    {
      label: '数量',
      prop: 'prodCount'
    },
    {
      label: '文件地址',
      prop: 'fileUrl',
      render(h, { row }) {
        return (
          <ElLink href={row.fileUrl} target="_blank" type="primary">
            查看
          </ElLink>
        )
      }
    }
  ],
  { showOverflowTooltip: true }
)
const list = ref({
  produceTypesetNo: { label: '大版号' },
  typesetFileName: { label: '大版文件名' },
  needFastProduce: { label: '加急生产' },
  createUser: { label: '创建人' },
  processRemark: { label: '工序备注' },
  machineType: { label: '机器类型' },
  skuName: { label: 'sku名' },
  skuLength: { label: 'sku长度' },
  skuWidth: { label: 'sku宽度' },
  count: { label: '数量' },
  totalCount: { label: '总量' },
  processNameList: { label: '工序列表' },
  processType: { label: '工序类型' },
  typesetFormula: { label: '大版公式', span: 2 },
  createTime: {
    label: '创建时间',
    formatter(v) {
      return YYYYMMDD(v)
    }
  },
  prodFormula: { label: '产品公式', span: 2 },
  completeCraft: { label: '已完成工艺', formatter: (v) => v.join(',') },
  unCompleteCrate: { label: '未完成工艺' }
})

async function calcCost() {
  calcCostLoading.value = true
  const [err, res] = await to(
    OrderAPI.recalculateCostAmount([props.orderProd.systemOrderLineId])
  )
  if (!err) {
    ElMessage.success(`${res.data}条数据成功计算成本`)
  }
  calcCostLoading.value = false
}

async function submit() {
  if (!costAmount.value) {
    return ElMessage.error('请输入新成本')
  }
  submitLoading.value = true
  const [err, res] = await to(
    OrderAPI.updateCostAmount({
      systemOrderLineId: props.orderProd.systemOrderLineId,
      customCostAmount: costAmount.value * 100
    })
  )
  if (!err) {
    ElMessage.success('修改成功')
    emit('success')
  }
  submitLoading.value = false
}

async function getData() {
  loading.value = true
  const [err, res] = await to(
    DianSanAPI.getTypesetByProd({
      systemOrderLineId: props.orderProd.systemOrderLineId
    })
  )
  if (!err) {
    if (res.data && 'code' in res.data && res.data.code !== 200) {
      errMsg.value = res.data.msg
    } else {
      data.value = res.data
    }
  }
  loading.value = false
}
</script>
<style lang=""></style>
