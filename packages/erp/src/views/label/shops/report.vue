<template v-if="props.open">
  <div>
    <h3>订单量</h3>
    <el-card class="mt-2">
      <div class="flex justify-around grid-cols-5">
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">今日</span>
          <p
            class="scInfo"
            @click="
              queryList(
                dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss'),
                dayjs()
                  .add(1, 'day')
                  .startOf('day')
                  .format('YYYY-MM-DD HH:mm:ss')
              )
            "
          >
            {{ formula ? formula?.todayFormula.num : '0' }}
          </p>
          <span class="text-sm" v-if="formula"
            ><span class="text-red-500 font-bold mr-1">{{
              formula.todayFormula.incomplete
            }}</span
            >件订单货品未报价</span
          >
        </div>
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">昨日</span>
          <p
            class="scInfo"
            @click="
              queryList(
                dayjs()
                  .add(-1, 'd')
                  .startOf('day')
                  .format('YYYY-MM-DD HH:mm:ss'),
                dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss')
              )
            "
          >
            {{ formula ? formula?.yesterdayFormula.num : '0' }}
          </p>
          <span class="text-sm" v-if="formula"
            ><span class="text-red-500 font-bold mr-1">{{
              formula.yesterdayFormula.incomplete
            }}</span
            >件订单货品未报价</span
          >
        </div>
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">近七天</span>
          <p
            class="scInfo"
            @click="
              queryList(
                dayjs()
                  .add(-7, 'd')
                  .startOf('day')
                  .format('YYYY-MM-DD HH:mm:ss'),
                dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss')
              )
            "
          >
            {{ formula ? formula?.sevenDaysFormula.num : '0' }}
          </p>
          <span class="text-sm" v-if="formula"
            ><span class="text-red-500 font-bold mr-1">{{
              formula.sevenDaysFormula.incomplete
            }}</span
            >件订单货品未报价</span
          >
        </div>
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">本月</span>
          <p
            class="scInfo"
            @click="
              queryList(
                dayjs().startOf('month').format('YYYY-MM-DD HH:mm:ss'),
                dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss')
              )
            "
          >
            {{ formula ? formula?.monthFormula.num : '0' }}
          </p>
          <span class="text-sm" v-if="formula"
            ><span class="text-red-500 font-bold mr-1">{{
              formula.monthFormula.incomplete
            }}</span
            >件订单货品未报价</span
          >
        </div>
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">总计</span>
          <p class="scInfo" @click="queryList(null, null)">
            {{ formula ? formula?.allFormula.num : '0' }}
          </p>
          <span class="text-sm" v-if="formula"
            ><span class="text-red-500 font-bold mr-1">{{
              formula.allFormula.incomplete
            }}</span
            >件订单货品未报价</span
          >
        </div>
      </div>
    </el-card>
    <h3>利润</h3>
    <el-card class="my-2">
      <div class="flex justify-items-center grid grid-cols-5">
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">今日</span>
          <p
            class="scInfo"
            @click="
              queryList(
                dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss'),
                dayjs()
                  .add(1, 'day')
                  .startOf('day')
                  .format('YYYY-MM-DD HH:mm:ss')
              )
            "
          >
            {{
              formula
                ? amountFormatter(formula.todayFormula.profit / 100)
                : '--'
            }}
          </p>
          <span class="text-sm text-center" v-if="formula">{{
            formula.todayFormula.formula
          }}</span>
        </div>
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">昨日</span>
          <p
            class="scInfo"
            @click="
              queryList(
                dayjs()
                  .add(-1, 'd')
                  .startOf('day')
                  .format('YYYY-MM-DD HH:mm:ss'),
                dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss')
              )
            "
          >
            {{
              formula
                ? amountFormatter(formula.yesterdayFormula.profit / 100)
                : '--'
            }}
          </p>
          <span class="text-sm text-center" v-if="formula">{{
            formula.yesterdayFormula.formula
          }}</span>
        </div>
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">近七天</span>
          <p
            class="scInfo"
            @click="
              queryList(
                dayjs()
                  .add(-7, 'd')
                  .startOf('day')
                  .format('YYYY-MM-DD HH:mm:ss'),
                dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss')
              )
            "
          >
            {{
              formula
                ? amountFormatter(formula.sevenDaysFormula.profit / 100)
                : '--'
            }}
          </p>
          <span class="text-sm text-center" v-if="formula">{{
            formula.sevenDaysFormula.formula
          }}</span>
        </div>
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">本月</span>
          <p
            class="scInfo"
            @click="
              queryList(
                dayjs().startOf('month').format('YYYY-MM-DD HH:mm:ss'),
                dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss')
              )
            "
          >
            {{
              formula
                ? amountFormatter(formula.monthFormula.profit / 100)
                : '--'
            }}
          </p>
          <span class="text-sm text-center" v-if="formula">{{
            formula.monthFormula.formula
          }}</span>
        </div>
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">总计</span>
          <p class="scInfo" @click="queryList(null, null)">
            {{
              formula ? amountFormatter(formula.allFormula.profit / 100) : '--'
            }}
          </p>
          <span class="text-sm text-center" v-if="formula">{{
            formula.allFormula.formula
          }}</span>
        </div>
      </div>
    </el-card>
    <h3>T单</h3>
    <el-card class="my-2">
      <div class="justify-items-center grid grid-cols-5">
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">今日</span>
          <p
            class="scInfo"
            @click="
              queryList(
                dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss'),
                dayjs()
                  .add(1, 'day')
                  .startOf('day')
                  .format('YYYY-MM-DD HH:mm:ss'),
                true
              )
            "
          >
            {{
              formula ? amountFormatter(formula['t-todayTurnover'] / 100) : '--'
            }}
          </p>
          <span class="text-sm text-center" v-if="formula"
            >总计
            <span class="text-red-500 font-bold mr-1">{{
              formula['t-todayNum']
            }}</span>
            单</span
          >
        </div>
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">昨日</span>
          <p
            class="scInfo"
            @click="
              queryList(
                dayjs()
                  .add(-1, 'd')
                  .startOf('day')
                  .format('YYYY-MM-DD HH:mm:ss'),
                dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss'),
                true
              )
            "
          >
            {{
              formula
                ? amountFormatter(formula['t-yesterdayTurnover'] / 100)
                : '--'
            }}
          </p>
          <span class="text-sm text-center" v-if="formula"
            >共计
            <span class="text-red-500 font-bold mr-1">
              {{ formula['t-yesterdayNum'] }} </span
            >单
          </span>
        </div>
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">近七天</span>
          <p
            class="scInfo"
            @click="
              queryList(
                dayjs()
                  .add(-7, 'd')
                  .startOf('day')
                  .format('YYYY-MM-DD HH:mm:ss'),
                dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss'),
                true
              )
            "
          >
            {{
              formula ? amountFormatter(formula['t-monthTurnover'] / 100) : '--'
            }}
          </p>
          <span class="text-sm text-center" v-if="formula"
            >共计
            <span class="text-red-500 font-bold mr-1">
              {{ formula['t-sevenDaysNum'] }} </span
            >单
          </span>
        </div>
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">本月</span>
          <p
            class="scInfo"
            @click="
              queryList(
                dayjs().startOf('month').format('YYYY-MM-DD HH:mm:ss'),
                dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss'),
                true
              )
            "
          >
            {{
              formula ? amountFormatter(formula['t-monthTurnover'] / 100) : '--'
            }}
          </p>
          <span class="text-sm text-center" v-if="formula"
            >共计
            <span class="text-red-500 font-bold mr-1">
              {{ formula['t-monthNum'] }} </span
            >单
          </span>
        </div>
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">总计</span>
          <p class="scInfo" @click="queryList(null, null, true)">
            {{
              formula ? amountFormatter(formula['t-allTurnover'] / 100) : '--'
            }}
          </p>
          <span class="text-sm text-center" v-if="formula"
            >共计
            <span class="text-red-500 font-bold mr-1">
              {{ formula['t-allNum'] }} </span
            >单
          </span>
        </div>
      </div>
    </el-card>
    <h3>流水</h3>
    <el-card class="my-2">
      <div class="flex justify-items-center grid grid-cols-5">
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">今日</span>
          <p
            class="scInfo"
            @click="
              queryList(
                dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss'),
                dayjs()
                  .add(1, 'day')
                  .startOf('day')
                  .format('YYYY-MM-DD HH:mm:ss')
              )
            "
          >
            {{ formula ? amountFormatter(formula.todayTurnover / 100) : '--' }}
          </p>
        </div>
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">昨日</span>
          <p
            class="scInfo"
            @click="
              queryList(
                dayjs()
                  .add(-1, 'd')
                  .startOf('day')
                  .format('YYYY-MM-DD HH:mm:ss'),
                dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss')
              )
            "
          >
            {{
              formula ? amountFormatter(formula.yesterdayTurnover / 100) : '--'
            }}
          </p>
        </div>
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">近七天</span>
          <p
            class="scInfo"
            @click="
              queryList(
                dayjs()
                  .add(-7, 'd')
                  .startOf('day')
                  .format('YYYY-MM-DD HH:mm:ss'),
                dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss')
              )
            "
          >
            {{
              formula ? amountFormatter(formula.sevenDaysTurnover / 100) : '--'
            }}
          </p>
        </div>
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">本月</span>
          <p
            class="scInfo"
            @click="
              queryList(
                dayjs().startOf('month').format('YYYY-MM-DD HH:mm:ss'),
                dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss')
              )
            "
          >
            {{ formula ? amountFormatter(formula.monthTurnover / 100) : '--' }}
          </p>
        </div>
        <div class="flex flex-col my-4 justify-center">
          <span class="text-xl text-center">总计</span>
          <p class="scInfo" @click="queryList(null, null)">
            {{ formula ? amountFormatter(formula.allTurnover / 100) : '--' }}
          </p>
        </div>
      </div>
    </el-card>
    <el-dialog
      v-if="d3ListParams"
      :title="`${d3ListParams.shopName} ${
        d3ListParams.start && d3ListParams.end
          ? `${d3ListParams.start} - ${d3ListParams.end} 报表`
          : '报表'
      }`"
      width="90vw"
      top="20px"
      :model-value="d3ListParams"
      @closed="d3ListParams = null"
    >
      <report-detail
        :start="d3ListParams.start"
        :end="d3ListParams.end"
        :isTOrd="d3ListParams.isTOrd"
        :shop-name="d3ListParams.shopName"
      />
    </el-dialog>
  </div>
</template>
<script setup lang="tsx">
import { useCol } from '@qiyin/hooks'
// import { useConfig } from '@/hooks'
import { isEmpty, timeFormat } from '@qiyin/utils'
import { ElForm, ElButton, ElTable, ElDialog, ElMessageBox } from 'element-plus'
import { ShopAPI } from '@api/index'
import { useRequest } from 'vue-request'
// import type { ProduceFlowOrderDesign } from '@api/data-contracts'
import { ref, reactive } from 'vue'
import to from 'await-to-js'
import type { CodeTemplate } from '@qiyin/types'
import dayjs from 'dayjs'
import reportDetail from './reportDetail.vue'
import { amountFormatter } from '@qiyin/utils'

type PropsType = {
  open: boolean
  detail: Record<string, any>
}

const props = withDefaults(defineProps<PropsType>(), {
  detail: null
})
const emit = defineEmits(['close', 'add'])
const formula = ref(null)
const d3ListParams = ref(null)

const { run, loading, error } = useRequest((ShopAPI as any).getErpShopFormula)

function queryList(start, end, isTOrder = false) {
  d3ListParams.value = {
    start,
    end,
    shopName: props.detail.shopName,
    isTOrd: isTOrder
  }
}

async function handleQuery() {
  const res = await run({
    id: (props.detail as any).id
  })

  if ((res as any).code === 200) {
    formula.value = (res as any).data
  }
}

async function init() {
  await handleQuery()
}

init()
</script>
<style lang="postcss">
.scInfo {
  @apply text-green-500 hover:text-green-700 text-[2rem] font-bold cursor-pointer mt-4 mb-0 text-center overflow-hidden text-ellipsis;
}
</style>
