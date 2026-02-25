<template>
  <el-dialog
    @open="init"
    title="修改报价"
    align-center
    :model-value="props.open"
    destroy-on-close
    append-to-body
    width="80vw"
    @closed="emit('close')"
  >
    <div v-if="loading">
      <el-skeleton :rows="16"></el-skeleton>
    </div>
    <div v-else>
      <el-tabs type="border-card">
        <el-tab-pane label="起印">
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
            <el-tabs v-model="activeName">
              <el-tab-pane label="成本报价" name="CBBJ">
                <template #label>
                  <div class="flex items-center space-x-1">
                    <span
                      class="icon-[ri--price-tag-3-line]"
                      role="img"
                      aria-hidden="true"
                    ></span>
                    <span>成本报价</span>
                  </div>
                </template>
                <qy-quote
                  type-key="ST-CBBJ"
                  :quote-detail="quoteDetail"
                  :quotes="quotes"
                  :order-prod="props.orderProd"
                  @set-cost-amount="(val) => (cbCostAmount = val)"
                />
              </el-tab-pane>
              <el-tab-pane label="电商报价" name="DSBJ">
                <template #label>
                  <div class="flex items-center space-x-1">
                    <span
                      class="icon-[ph--paypal-logo]"
                      role="img"
                      aria-hidden="true"
                    ></span>
                    <span>电商报价</span>
                  </div>
                </template>
                <qy-quote
                  type-key="ST-DSBJ"
                  :quote-detail="quoteDetail"
                  :quotes="quotes"
                  :order-prod="props.orderProd"
                  @set-cost-amount="(val) => (dsCostAmount = val)"
                />
              </el-tab-pane>
            </el-tabs>
          </div>
        </el-tab-pane>
        <el-tab-pane label="盛大">
          <other />
        </el-tab-pane>
        <el-tab-pane label="鲍鱼">
          <other />
        </el-tab-pane>
        <div class="flex mt-4 space-x-4 items-center">
          <div>
            <el-button
              plain
              type="primary"
              @click="calcCost"
              :loading="calcCostLoading"
            >
              <span
                class="icon-[material-symbols--calculate-outline] text-lg mr-1"
                role="img"
                aria-hidden="true"
              ></span>
              重新报价
            </el-button>
          </div>
          <div
            class="flex items-center bg-indigo-50 rounded px-4 py-1 space-x-2"
          >
            <div>
              <span
                >原成本报价:
                <span class="text-indigo-500 font-bold text-lg">
                  ￥{{
                    amountFormatter(props.orderProd.customCostAmount / 100)
                  }}
                </span>
              </span>
            </div>
            <div class="flex items-center space-x-1">
              <span class="whitespace-nowrap">新成本报价: </span>
              <el-input size="small" v-model="cbCostAmount"></el-input>
              <el-button
                text
                type="primary"
                :loading="submitLoading"
                @click="submitCB"
                >修改成本报价</el-button
              >
            </div>
          </div>
          <div
            class="flex items-center bg-indigo-50 rounded px-4 py-1 space-x-2"
          >
            <div>
              <span
                >原电商报价:
                <span class="text-indigo-500 font-bold text-lg">
                  ￥{{
                    amountFormatter(props.orderProd.customPayedAmount / 100)
                  }}
                </span>
              </span>
            </div>
            <div class="flex items-center space-x-1">
              <span class="whitespace-nowrap">新电商报价: </span>
              <el-input size="small" v-model="dsCostAmount"></el-input>
              <el-button
                text
                type="primary"
                :loading="submitLoading"
                @click="submitDS"
                >修改电商成本</el-button
              >
            </div>
          </div>
        </div>
      </el-tabs>
    </div>
  </el-dialog>
</template>
<script lang="jsx" setup>
import { OrderAPI } from '@api/index'
import { useCol } from '@qiyin/hooks'
import { amountFormatter } from '@qiyin/utils'
import to from 'await-to-js'
import { ElMessage } from 'element-plus'
import detail from './detail'
import other from './other'
import qyQuote from './qyQuote'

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

const loading = ref(true)
const quoteDetail = ref()
const quotes = ref()
const cbCostAmount = ref('')
const dsCostAmount = ref('')
const submitLoading = ref(false)
const errMsg = ref()
const activeName = ref('CBBJ')
const calcCostLoading = ref(false)

const emit = defineEmits(['close'])

async function calcCost() {
  calcCostLoading.value = true
  const [err, res] = await to(
    OrderAPI.quoteMatchByProd([props.orderProd.systemOrderLineId])
  )
  if (!err) {
    ElMessage.success(`${res.data}条数据成功计算成本`)
  }
  calcCostLoading.value = false
}

async function getQuoteDetail() {
  if (!props.orderProd.matchId) return
  const [err, res] = await to(
    OrderAPI.getMatchedById({
      matchedId: props.orderProd.matchId
    })
  )
  if (!err && res.data) {
    quoteDetail.value = JSON.parse(res.data.ownSystemQuoteResponse)
  }
}

async function getQuoteList() {
  const [err, res] = await to(
    OrderAPI.getOtherQuoteList({
      systemOrderLineId: props.orderProd.systemOrderLineId
    })
  )
  if (!err) {
    if ('code' in res.data && res.data.code !== 200) {
      errMsg.value = res.data.msg
      return
    }
    quotes.value = res.data
    // selectMaterial.value = res.data.data.materialResultList[0]
  }
}

async function submitCB() {
  if (!cbCostAmount.value) {
    return ElMessage.error('请输入新成本')
  }
  submitLoading.value = true
  const [err, res] = await to(
    OrderAPI.updateProdAmount({
      systemOrderLineId: props.orderProd.systemOrderLineId,
      customCostAmount: cbCostAmount.value * 100
    })
  )
  if (!err) {
    ElMessage.success('修改成功')
    emit('success')
  }
  submitLoading.value = false
}

async function submitDS() {
  if (!dsCostAmount.value) {
    return ElMessage.error('请输入新成本')
  }
  submitLoading.value = true
  const [err, res] = await to(
    OrderAPI.updatePayedAmount({
      systemOrderLineId: props.orderProd.systemOrderLineId,
      customPayedAmount: dsCostAmount.value * 100
    })
  )
  if (!err) {
    ElMessage.success('修改成功')
    emit('success')
  }
  submitLoading.value = false
}

async function init() {
  errMsg.value = null
  loading.value = true
  await getQuoteDetail()
  await getQuoteList()
  loading.value = false
}
</script>
<style lang=""></style>
