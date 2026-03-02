<template>
  <div class="flex justify-center items-center w-full">
    <!-- <span class="w-[70px]">选择产品</span> -->
    <el-button @click="associationFlag = true">选择产品</el-button>
    <Product
      v-if="associationFlag"
      :open="associationFlag"
      @close="associationFlag = false"
      @save="saveAssociation"
    ></Product>
    <div class="ml-2">
      {{
        selectedProduct?.finishedProductCode
          ? selectedProduct?.finishedProductName +
            '(' +
            selectedProduct?.finishedProductCode +
            ')'
          : null
      }}
    </div>
    <!-- <el-select
      v-model="selectedProduct"
      filterable
      clearable
      remote
      default-first-option
      style="width: 240px"
      fit-input-width
      reserve-keyword
      value-key="finishedProductCode"
      placeholder="名称/编号"
      :remote-method="querySearchAsync"
      :loading="loading"
      @change="handleSelect"
    >
      <template #label>
        {{
          selectedProduct.finishedProductCode
            ? selectedProduct.finishedProductName +
              "(" +
              selectedProduct.finishedProductCode +
              ")"
            : null
        }}
      </template>
      <el-option
        v-for="item in productList"
        :key="item.finishedProductCode"
        :label="item.finishedProductName + '(' + item.finishedProductCode + ')'"
        :value="item"
      />
    </el-select> -->
  </div>
</template>

<script setup>
import { onActivated, onMounted, ref } from 'vue'
import { ProductAPI } from '@api/index'
import to from 'await-to-js'
import guidePageStore from '@/store/modules/guidePage'
import Product from '@/components/selectRadioProduct'

const selectedProduct = ref()
const productList = ref([])
const loading = ref(true)
const store = guidePageStore()

const associationFlag = ref(false)

onActivated(() => {
  console.log(store)
  if (store.productCode) {
    selectedProduct.value = {
      finishedProductCode: store.productCode,
      finishedProductName: store.productName
    }
  } else {
    selectedProduct.value = null
  }
})

const saveAssociation = (selection) => {
  const data = selection[0]
  if (data) {
    selectedProduct.value = {
      finishedProductCode: data.finishedProductCode,
      finishedProductName: data.finishedProductName
    }
    store.setProductCode(data.finishedProductCode)
    store.setProductName(data.finishedProductName)
    store.setStepList([])
  } else {
    store.setProductCode('')
    store.setProductName('')
    store.setStepList([])
  }

  associationFlag.value = false
}

const querySearchAsync = async (queryString) => {
  loading.value = true
  const body = {
    category: [],
    code: '',
    conditions: '',
    orgCode: '',
    page: 1,
    pageSize: 50,
    required: '',
    togetherType: '',
    type: ''
  }

  if (queryString) {
    body.conditions = queryString
  }

  const [error, response] = await to(ProductAPI.getProductList(body))
  if (!error) {
    const results = response.data.records
    productList.value = results
  }
  loading.value = false
}
const handleSelect = (item) => {
  if (item) {
    store.setProductCode(item.finishedProductCode)
    store.setProductName(item.finishedProductName)
    store.setStepList([])
  } else {
    store.setProductCode('')
    store.setProductName('')
    store.setStepList([])
  }
}
</script>

<style lang="scss" scoped></style>
