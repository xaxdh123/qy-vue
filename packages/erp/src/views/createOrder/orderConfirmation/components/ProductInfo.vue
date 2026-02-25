<!-- components/ProductInfo.vue -->
<template>
  <div>
    <el-divider class="mt-2"> ** 货品信息 ** </el-divider>
    <template v-for="(formVal, index) in validForms" :key="formVal.index">
      <div v-if="formVal.children?.length">
        <div class="h-[44px] text-[20px] font-bold pl-1">
          组合：{{ formVal.finishedProductName }}
        </div>
        <div class="bg-[#f4f7ff] shadow">
          <el-form
            :ref="
              (el) => {
                formRef[formVal.index] = el
              }
            "
            :rules="rules"
            :model="formVal"
            class="mb-2 p-4 rounded-t-none rounded-lg flex justify-between"
          >
            <div class="flex-col w-[calc(100%-340px)]">
              <div
                v-for="(formValSub, indexSub) in validForms"
                :key="formValSub.index"
                class="mb-4 w-full"
              >
                <el-scrollbar
                  class="scrollbar-flex-content"
                  v-if="formVal.index === formValSub.parentIndex"
                >
                  <!-- 失败 -->
                  <div
                    v-if="
                      backStatus.findIndex((item) => item.isSuccess == -1) > -1
                    "
                  >
                    <div
                      class="text-red-500 font-bold mb-2 text-[14px]"
                      v-if="
                        backStatus.find(
                          (itemB) =>
                            itemB.prod === formValSub.finishedProductName
                        )?.isSuccess == -1
                      "
                    >
                      提示：{{
                        backStatus.find(
                          (itemB) =>
                            itemB.prod === formValSub.finishedProductName
                        )?.data
                      }}
                    </div>
                    <div
                      class="text-green-500 font-bold mb-2 text-[14px]"
                      v-else
                    >
                      数据正确
                    </div>
                  </div>
                  <div
                    v-else-if="
                      backStatus.find(
                        (itemB) => itemB.prod === formValSub.finishedProductName
                      )?.data
                    "
                  >
                    <div class="text-green-500 font-bold mb-2 text-[14px]">
                      生产大单号：{{
                        backStatus.find(
                          (itemB) =>
                            itemB.prod === formValSub.finishedProductName
                        )?.data
                      }}
                    </div>
                  </div>
                  <prod-table
                    class="w-full"
                    :name="formValSub.finishedProductName"
                    :preset-product-name="formValSub.presetProductName"
                    :flow-product-remark="formValSub.flowProductRemark"
                    :tree-prod="formValSub.product"
                    @change-name="(data) => handleNameChange(data, indexSub)"
                    :showButton="!defaultForm.recordId"
                  />

                  <div class="text-[14px] font-bold" v-if="props.designList.length">设计单列表</div>
                  <div class="flex jusitfy-start p-2" v-if="props.designList.length">
                    <div
                      v-for="design1 in props.designList"
                      :key="indexSub"
                      @click="handleSelectDesign(formValSub, design1, indexSub)"
                      class="flex flex-col border-solid border-2 cursor-pointer p-2 transition-all relative mr-2"
                      :class="[
                        formValSub.designList?.includes(design1)
                          ? 'border-blue-400'
                          : 'border-gray-200'
                      ]"
                    >
                      <el-image
                        :src="design1.designImage"
                        fit="contain"
                        class="w-[100px] h-[100px]"
                      />
                      <div class="text-center w-[100px]">{{ design1.designCode }}</div>
                    </div>
                  </div>
                </el-scrollbar>
              </div>
            </div>
            <div class="w-[300px] flex justify-between ml-2">
              <div class="w-[300px] flex justify-center flex-col">
                <div>
                  <el-form-item label="货品成本" prop="costCostAmount">
                    <el-input
                      class="self-auto [&_input]:text-right w-full"
                      v-model="formVal.costCostAmount"
                      type="number"
                      @mousewheel.native.prevent
                      @DOMMouseScroll.native.prevent
                      @blur="changeCost(index)"
                    />
                  </el-form-item>
                  <el-form-item
                    prop="freight"
                    :label="
                      formVal.isPostage == '不包邮' ? '不包邮' : '包邮【运费】'
                    "
                  >
                    <el-input
                      :disabled="formVal.isPostage == '不包邮'"
                      type="number"
                      class="self-auto [&_input]:text-right w-full"
                      @blur="changeFreight(index)"
                      @mousewheel.native.prevent
                      @DOMMouseScroll.native.prevent
                      @click="
                        ($event) => {
                          console.log($event)
                          $event.currentTarget.select()
                        }
                      "
                      v-model="formVal.freight"
                    />
                  </el-form-item>
                </div>
                <el-form-item
                  v-if="!formVal.quoteOrderCode"
                  label="成本附图"
                  prop="amountImg"
                >
                  <upload-image
                    remove
                    class="ml-2 !w-[128px] !h-[128px]"
                    v-model="formVal.amountImg"
                    @success-upload="(data) => handleUploadSuccess(data, index)"
                  />
                </el-form-item>
              </div>
            </div>
          </el-form>
        </div>
      </div>
      <div v-else-if="!formVal.children.length && !formVal.parentIndex">
        <div class="bg-[#f4f7ff] shadow">
          <el-form
            :ref="
              (el) => {
                formRef[formVal.index] = el
              }
            "
            :rules="rules"
            :model="formVal"
            class="mb-2 p-4 rounded-t-none rounded-lg flex justify-between"
          >
            <el-scrollbar class="scrollbar-flex-content w-[calc(100%-340px)]">
              <div
                v-if="backStatus.findIndex((item) => item.isSuccess == -1) > -1"
              >
                <div
                  class="text-red-500 font-bold mb-2 text-[14px]"
                  v-if="backStatus[index]?.isSuccess == -1"
                >
                  提示：{{ backStatus[index]?.data }}
                </div>
                <div class="text-green-500 font-bold mb-2 text-[14px]" v-else>
                  数据正确
                </div>
              </div>
              <div v-else-if="backStatus[index]?.data">
                <div class="text-green-500 font-bold mb-2 text-[14px]">
                  生产大单号：{{ backStatus[index]?.data }}
                </div>
              </div>
              <prod-table
                class="w-full"
                :name="formVal.finishedProductName"
                :preset-product-name="formVal.presetProductName"
                :flow-product-remark="formVal.flowProductRemark"
                :tree-prod="formVal.product"
                @change-name="(data) => handleNameChange(data, index)"
                :showButton="!defaultForm.recordId"
              />
              <div class="text-[14px] font-bold" v-if="props.designList.length">设计单列表</div>
              <div class="flex jusitfy-start p-2" v-if="props.designList.length">
                <div
                  v-for="design in props.designList"
                  @click="handleSelectDesign(formVal, design, index)"
                  class="flex flex-col border-solid border-2 cursor-pointer p-2 transition-all relative mr-1"
                  :class="[
                    formVal.designList?.includes(design)
                      ? 'border-blue-400'
                      : 'border-gray-200'
                  ]"
                >
                  <el-image
                    :src="design.designImage"
                    fit="contain"
                    class="w-[100px] h-[100px]"
                  />
                  <div class="text-center w-[100px]">{{ design.designCode }}</div>
                </div>
              </div>
            </el-scrollbar>

            <div class="w-[300px] flex justify-between ml-2">
              <div class="w-[300px] flex justify-between flex-col">
                <div>
                  <el-form-item label="货品成本" prop="costCostAmount">
                    <el-input
                      class="self-auto [&_input]:text-right w-full"
                      v-model="formVal.costCostAmount"
                      type="number"
                      @mousewheel.native.prevent
                      @DOMMouseScroll.native.prevent
                      @blur="changeCost(index)"
                    />
                  </el-form-item>
                  <el-form-item
                    prop="freight"
                    :label="
                      formVal.isPostage == '不包邮' ? '不包邮' : '包邮【运费】'
                    "
                  >
                    <el-input
                      :disabled="formVal.isPostage == '不包邮'"
                      type="number"
                      class="self-auto [&_input]:text-right w-full"
                      @blur="changeFreight(index)"
                      @mousewheel.native.prevent
                      @DOMMouseScroll.native.prevent
                      @click="
                        ($event) => {
                          console.log($event)
                          $event.currentTarget.select()
                        }
                      "
                      v-model="formVal.freight"
                    />
                  </el-form-item>
                </div>
                <el-form-item
                  v-if="!formVal.quoteOrderCode"
                  label="成本附图"
                  prop="amountImg"
                >
                  <upload-image
                    remove
                    class="ml-2 !w-[128px] !h-[128px]"
                    v-model="formVal.amountImg"
                    @success-upload="(data) => handleUploadSuccess(data, index)"
                  />
                </el-form-item>
              </div>
            </div>
          </el-form>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="jsx">
import { computed, ref } from 'vue'
import ProdTable from '@/components/prodPreview'
import UploadImage from '@qiyin/components/imageUpload/index.vue'
import CopyImgUpload from '@qiyin/components/CopyImgUpload'
import { type } from '@/views/box/relation/jsonConfig'
const patImgRef = ref(null)
const formRef = ref([])
const validatePass = (rule, value, callback) => {
  if (value === '') {
    callback(new Error('金额不能为空'))
  } else {
    callback()
  }
}
const props = defineProps({
  isChange: {
    type: Boolean,
    default: false
  },
  forms: {
    type: Array,
    default: () => []
  },
  defaultForm: {
    type: Object,
    default: () => ({})
  },
  backStatus: {
    type: Array,
    default: () => []
  },
  designList: Array
})
const rules = ref({
  // costCostAmount: [
  //     {
  //       message: '请输入货品成本金额',
  //       trigger: 'change'
  //     },
  //     { validator: validatePass, trigger: 'blur' }
  // ],
  // freight: [
  //   {
  //     required: true,
  //     message: '请输入包邮运费',
  //     trigger: 'change'
  //   },
  //       { validator: validatePass, trigger: 'blur' }
  // ],
  // amountImg: [
  //   {
  //     message: '请上传凭证',
  //     trigger: 'change'
  //   }
  // ]
})
const emit = defineEmits(['update:forms'])
// 计算属性
const validForms = computed(() => {
  let newArray = props.forms?.filter((form) => {
    form.children = form.children ?? []
    form.parentIndex = form.parentIndex ?? ''
    if (form && form.status !== 'success') {
      if (form.isPostage == '不包邮') form.freight = 0
      return form
    }
  })
  return newArray
})
function changeCost(index) {
  if (validForms.value[index].costCostAmount === '') return
  validForms.value[index].costCostAmount = Number(
    validForms.value[index].costCostAmount
  ).toFixed(2)
}
function changeFreight(index) {
  // if (validForms.value[index].freight === '') return
  validForms.value[index].freight = Number(
    validForms.value[index].freight
  ).toFixed(2)
}

// 方法   修改 货品名称
const handleNameChange = (data, index) => {
  const newForms = validForms.value
  newForms[index].finishedProductName = data
  emit('update:forms', newForms[index])
}

function handleSelectDesign(form, design, index) {
  // console.log('2------', form, design, index)
  if (props.isChange) return

  const newForms = validForms.value
  if (form.designList?.includes(design)) {
    form.designList = form.designList.filter((item) => item !== design)
  } else {
    form.designList.push(design)
  }
  emit('update:forms', newForms[index])
}

async function validate() {
  let itemStatus = []
  formRef.value.map((item) => {
    itemStatus.push(item.validate())
  })
  let result = await Promise.all(itemStatus)
}
const handleUploadSuccess = (data, index) => {
  const newForms = validForms.value
  newForms[index].amountImg = data[0]?.url || ''
  emit('update:forms', newForms[index])
}
defineExpose({
  validate
})
</script>

<style scoped>
.scrollbar-flex-content {
  /* 自定义滚动条样式 */
}
:deep(
    input[type='number']::-webkit-inner-spin-button,
    input[type='number']::-webkit-outer-spin-button
  ) {
  -webkit-appearance: none;
  margin: 0;
}
</style>
