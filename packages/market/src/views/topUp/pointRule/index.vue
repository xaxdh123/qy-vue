<template>
  <div>
    <el-row justify="center">
      <el-col :span="18">
        <div class="append-header">
          <!-- <router-link
        :to="{ name:  }"
        style="display: flex"
        class="hover:text-blue-500 transition-colors"
      >
      </router-link> -->

          <h1>积分消费规则</h1>
        </div>
        <div class="pl-20 mt-8">
          <div class="text-xl mb-10">积分抵扣：</div>
          <div class="pl-20">
            每消耗
            <el-input
              v-model="form.integralPerDeduction"
              style="width: 240px"
              class="mx-2"
            />积分， 可抵扣<el-input
              v-model="form.deductionAmount"
              style="width: 240px"
              class="mx-2"
            />元
          </div>
          <div class="pl-20 mt-10">
            订单超过<el-input
              v-model="form.orderAmountLimit"
              style="width: 240px"
              class="mx-2"
            />元<span class="mx-1">，</span>才可以使用
          </div>
        </div>
        <div class="pl-20 mt-20">
          <div class="text-xl mb-10">积分提现：</div>
          <div class="pl-20">
            每消耗
            <el-input
              v-model="form.integralPerWithdrawal"
              style="width: 240px"
              class="mx-2"
            />积分，可提现<el-input
              v-model="form.withdrawalAmount"
              style="width: 240px"
              class="mx-2"
            />元
          </div>
          <div class="pl-20 mt-10">
            超过<el-input
              v-model="form.withdrawalIntegralLimit"
              style="width: 240px"
              class="mx-2"
            />积分<span class="mx-2">，</span> 才可以提现
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>
<script setup name="PointRule">
import { useBottomBar } from '@qiyin/hooks'
import { ElMessage, ElButton, ElLink } from 'element-plus'
import IntegralAPI from '@/api/__generated__/Integral.ts'
const submitLoading = ref(false)
const form = reactive({
  id: 0,
  integralPerDeduction: 0,
  deductionAmount: 0,
  orderAmountLimit: 0,
  integralPerWithdrawal: 0,
  withdrawalAmount: 0,
  withdrawalIntegralLimit: 0
})
useBottomBar((h) => {
  return h('div', {}, [
    h(
      ElButton,
      {
        type: 'primary',
        loading: submitLoading.value,
        onClick() {
          save()
        }
      },
      { default: () => '提交' }
    )
  ])
})
const getList = async () => {
  const res = await IntegralAPI.getConsumeRule()
  Object.assign(form, res.data)
  form.deductionAmount = form.deductionAmount / 100
  form.orderAmountLimit = form.orderAmountLimit / 100
  form.withdrawalAmount = form.withdrawalAmount / 100
}
const save = async () => {
  const body = {
    ...form,
    deductionAmount: Number(form.deductionAmount) * 100,
    orderAmountLimit: Number(form.orderAmountLimit) * 100,
    withdrawalAmount: Number(form.withdrawalAmount) * 100
  }
  const res = await IntegralAPI.updateConsume(body)
  if (res.code === 200) {
    ElMessage.success('编辑积分消费规则成功')
    getList()
  }
}
getList()
</script>
<style scoped lang="scss">
.append-header {
  display: flex;
  align-items: center;

  .el-icon {
    font-size: 1.3rem;
    margin-right: 8px;
    cursor: pointer;
  }
}
</style>
