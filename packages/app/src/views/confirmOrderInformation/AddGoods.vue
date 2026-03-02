<template>
  <!-- 商品下单-------继续选购-----选择商品 -->
  <el-dialog
    v-model="props.open"
    title="选择商品"
    @closed="emit('close')"
    width="1500px"
    close-on-press-escape
    draggable
    top="10px"
    z-index="2000"
  >
    <div class="content">
      <div class="flex justify-between p-3">
        <div class="flex">
          <el-input
            v-model="form.conditions"
            placeholder="请输入商品名称"
            @keydown.enter="getGoodesList"
            style="width: 500px"
            @clear="getGoodesList"
          >
            <template #prepend>商品名:</template>
            <template #suffix
              ><el-button class="ml-4" :icon="Search" @click="getGoodesList">
                搜索
              </el-button></template
            >
          </el-input>
        </div>
      </div>
      <div class="product_list h-100 pt-5">
        <el-card
          class="product"
          v-for="(item, index) in tableData"
          :key="index"
          @click="getDetail(item)"
          :body-style="{ padding: '15px!important ' }"
        >
          <el-image
            class="img"
            :src="item.sellingWareUrl"
            :zoom-rate="1.2"
            :max-scale="7"
            :min-scale="0.2"
            :initial-index="4"
            fit="cover"
            :lazy="true"
          />
          <!-- <img class="img" :src="item.sellingWareUrl" /> -->
          <div class="text">
            <div class="name text-[16px]">{{ item.sellingWareName }}</div>
            <p>{{ item.sellingWareIntroduce }}</p>
            <div class="sales_volume">
              总销量：<span class="num">{{ item.sellingWareSellNum }}</span>
            </div>
          </div>
        </el-card>
      </div>
      <div class="page">
        <pagination
          v-show="total > 0"
          v-model:page="form.page"
          v-model:limit="form.pageSize"
          :total="total"
          @pagination="getGoodesList"
        />
      </div>
    </div>
    <GoodsDetail
      v-if="flag"
      :open="flag"
      @close="flag = false"
      :code="row?.sellingWareCode"
      @selectGoods="selectGoods"
    ></GoodsDetail>
  </el-dialog>
</template>
<script setup>
import { Search } from '@element-plus/icons-vue'
import { ref, reactive, defineProps, defineEmits } from 'vue'
import { useRouter } from 'vue-router'
import AppAPI from '@/api/__generated__/App'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import GoodsDetail from '@/components/GoodsDetaile/index.vue'

import to from 'await-to-js'
const router = useRouter()
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits()
const tableData = ref([])
const total = ref(0)
const categories = ref([])
const flag = ref(false)
const row = ref()
const type = ref('timeSort')
const order = ref('Desc')
const form = reactive({
  page: 1,
  pageSize: 10,
  conditions: '',
  code: '',
  category: [],
  type: '',
  togetherType: '',
  orgCode: '',
  sellingWareIntroduce: '',
  sellingWareTypeCode: ''
})
const getGoodesList = async () => {
  let arr = []
  arr = findItemByCode(categories.value, form.category)

  if (arr) {
    const temparr = []
    arr = await getCateAttrCode([arr])
    function getCateAttrCode(arr) {
      for (let j = 0; j < arr.length; j++) {
        if (arr[j].sellingWareCateCode) {
          1
          temparr.push(arr[j].sellingWareCateCode) // 添加hidden
        }
        if (arr[j].children) {
          getCateAttrCode(arr[j].children)
        }
      }

      return temparr
    }
  }
  const body = {
    ...form,
    category: arr === null ? [] : arr === 0 ? [] : arr,
    sellingWareIntroduce: form.sellingWareIntroduce.trim(),
    conditions: form.conditions.trim(),
    curStatus: parseInt('01000', 2)
  }
  body[type.value] = order.value
  const [err, res] = await to(AppAPI.getSellingWareList(body))
  if (!err) {
    tableData.value = res.data.records
    tableData.value.map((item) => {
      item.sellingWareIntroduce = item.sellingWareIntroduce.replace(
        /<[^>]*>/g,
        ''
      )
    })
    total.value = res.data.total
  }
}
getGoodesList()
const getCateList = async () => {
  const [err, res] = await to(
    AppAPI.getSellingWareCategory({ status: parseInt('1000', 2) })
  )
  if (!err) {
    const tree = arrayToTree(res.data, 'sellingWareCateCode')
    addPropertyToTree(tree, 'cateName', 'sellingWareCateCode')
    categories.value = tree
  }
}
function findItemByCode(arr, code) {
  if (code != '') {
    for (const item of arr) {
      if (item.sellingWareCateCode === code) {
        return item
      }

      if (item.children && item.children.length > 0) {
        const found = findItemByCode(item.children, code)
        if (found) {
          return found
        }
      }
    }
  }

  return null
}
const getDetail = (val) => {
  row.value = val
  flag.value = true
}
const selectGoods = (val) => {
  flag.value = false
  emit('addGoods', val)
}
getCateList()
</script>
<style scoped lang="scss">
::-webkit-scrollbar {
  display: none;
}
.content {
  width: 100%;
  :deep(.el-input__wrapper) {
    padding: 1px 0;
    padding-left: 11px;
  }
  .el-input {
    width: 50%;
  }
  .el-button {
    border-top: none;
    border-bottom: none;
    border-radius: 0;
  }
  .top {
    display: flex;
    justify-content: space-between;
    margin-bottom: 16px;
    .sortNo {
      display: flex;
    }
    .el-input {
      width: 250px;
      margin-left: 10px;
      border-radius: 100px;
      height: 30px;

      :deep(.el-input__wrapper) {
        border-radius: 30px;
      }
    }
    .m-2 {
      width: 80px;
      margin: 0;
      margin-right: 10px;

      :deep(.el-input__wrapper) {
        box-shadow: none !important;
      }
      :deep(.el-input__inner) {
        color: #77b86d !important;
      }
    }
    .button {
      background: #278a74;
      height: 30px;
      color: #fff;
      font-size: 14px;
      margin-right: 30px;
      margin-left: 10px;
      border-radius: 30px;
      i {
        margin-left: 4px;
      }
    }
    span {
      font-size: 12px;
      color: #236054;
    }
  }
  .product_list {
    width: 100%;
    min-height: 640px;
    display: flex;
    margin-top: 10px;
    // justify-content: space-between;
    flex-wrap: wrap;
    .product {
      width: 280px;
      height: 300px;

      box-sizing: border-box;
      cursor: pointer;
      font-size: 16px;

      margin: 0 6px;
      border: 1px solid transparent;
      margin-bottom: 16px;
      &:hover {
        background: rgb(208, 240, 208);
      }
      // :deep(.el-card__body) {
      //   padding: none;
      // }
      :deep(.el-card__body) {
        padding: 15px !important;
      }
      .img {
        width: 100%;
        height: 190px;
        background: #f1edec;
        border-radius: 2px;
      }
      .text {
        width: 100%;
        height: 100px;
      }
      .price {
        color: #d32800;
        margin-bottom: 10px;
        margin-top: 6px;
        .font {
          font-size: 14px;
        }
      }
      p {
        line-height: 18px;
        font-size: 12px;
        margin: 0;
        height: 36px;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        overflow: hidden;
        -webkit-line-clamp: 2; /* 显示的行数 */
        color: #999;
      }
      .sales_volume {
        font-size: 12px;
        color: #999999;

        margin-top: 6px;
        .num {
          color: #cf9173;
        }
      }
      .name {
      }
    }
  }
  .page {
    padding-right: 10px;
  }
}
</style>
