<template>
  <div class="app-container home">
    <el-row gutter="20" >
      <el-col :lg="14" :xs="24">
        <div style="display: block; white-space: nowrap; width: 100%">
          <h3>商品物流</h3>
        </div>
        <div class="flex justify-between min-h-[200px] p-10 w-full"
          style="box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12), 0 0 6px rgba(0, 0, 0, 0.04);border-radius: 10px;">
          <div class="scBox">
            <div class="scTitle">产品管理</div>
            <div class="scInfo text-cyan-500 hover:text-cyan-700"
              @click="router.push({ name: ROUTE_NAME_ENUM.PRODUCT_ROUTE })">
              {{ isLoading ? list.productCount : '-' }}
            </div>
          </div>
          <div class="scBox">
            <div class="scTitle">产品部件</div>
            <div class="scInfo text-cyan-500 hover:text-cyan-700"
              @click="router.push({ name: ROUTE_NAME_ENUM.WIDGET_ROUTE })">
              {{ isLoading ? list.widgetCount : '-' }}
            </div>
          </div>
          <div class="scBox">
            <div class="scTitle">商品管理</div>
            <div class="scInfo text-cyan-500 hover:text-cyan-700"
              @click="router.push({ name: ROUTE_NAME_ENUM.COMMODITY_ROUTE })">
              {{ isLoading ? list.sellingWareCount : '-' }}
            </div>
          </div>
          <div class="scBox">
            <div class="scTitle">规格管理</div>
            <div class="scInfo text-teal-500 hover:text-teal-700" @click="
              router.push({ name: ROUTE_NAME_ENUM.SPECIFICATION_ROUTE })
              ">
              {{ isLoading ? list.specificationCount : '-' }}
            </div>
          </div>
          <div class="scBox">
            <div class="scTitle">物流公司</div>
            <div class="scInfo text-teal-500 hover:text-teal-700" @click="
              router.push({
                name: ROUTE_NAME_ENUM.LOGISTICS_COMPANY_ROUTE
              })
              ">
              {{ isLoading ? list.expressCompanyCount : '-' }}
            </div>
          </div>
          <div class="scBox">
            <div class="scTitle">物流网点</div>
            <div class="scInfo text-teal-500 hover:text-teal-700" @click="
              router.push({ name: ROUTE_NAME_ENUM.LOGISTICS_DOT_ROUTE })
              ">
              {{ isLoading ? list.networkDotCount : '-' }}
            </div>
          </div>
          <div class="scBox">
            <div class="scTitle">物流策略</div>
            <div class="scInfo text-teal-500 hover:text-teal-700" @click="
              router.push({
                name: ROUTE_NAME_ENUM.LOGISTICS_STRATEGY_ROUTE
              })
              ">
              {{ isLoading ? list.costStrategyCount : '-' }}
            </div>
          </div>
        </div>
      </el-col>
      <el-col :lg="10" :xs="24">
        <div style="display: block; white-space: nowrap; width: 100%">
          <h3>生产数据</h3>
        </div>
        <div class=" min-h-[200px] flex justify-between p-10 shadow-xl"
          style="box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12), 0 0 6px rgba(0, 0, 0, 0.04);border-radius: 10px;">
          <div class="scBox">
            <div class="scTitle">工序管理</div>
            <div class="scInfo text-yellow-500 hover:text-yellow-700"
              @click="router.push({ name: ROUTE_NAME_ENUM.PROCESS_ROUTE })">
              {{ isLoading ? list.processCount : '-' }}
            </div>
          </div>
          <div class="scBox">
            <div class="scTitle">车间管理</div>
            <div class="scInfo text-yellow-500 hover:text-yellow-700"
              @click="router.push({ name: ROUTE_NAME_ENUM.WORKSHOP_ROUTE })">
              {{ isLoading ? list.workshopCount : '-' }}
            </div>
          </div>
          <div class="scBox">
            <div class="scTitle">机器管理</div>
            <div class="scInfo text-yellow-500 hover:text-yellow-700"
              @click="router.push({ name: ROUTE_NAME_ENUM.MACHINE_ROUTE })">
              {{ isLoading ? list.machineCount : '-' }}
            </div>
          </div>
          <div class="scBox">
            <div class="scTitle">工厂管理</div>
            <div class="scInfo text-yellow-500 hover:text-yellow-700" @click="
              router.push({ name: ROUTE_NAME_ENUM.FACTORY_ADDRESS_ROUTE })
              ">
              {{ isLoading ? list.factoryAddressCount : '-' }}
            </div>
          </div>
          <div class="scBox">
            <div class="scTitle">加工流程</div>
            <div class="scInfo text-yellow-500 hover:text-yellow-700"
              @click="router.push({ name: ROUTE_NAME_ENUM.PROCESSFLOW_ROUTE })">
              {{ isLoading ? list.factoryArrangeTemplateCount : '-' }}
            </div>
          </div>
        </div>
      </el-col>
      <el-col :lg="6">
        <div style="display: block; white-space: nowrap; width: 100%">
          <h3>基础数据</h3>
        </div>
        <div class=" min-h-[200px] flex justify-between p-10"
          style="box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12), 0 0 6px rgba(0, 0, 0, 0.04);border-radius: 10px;">
          <div class="scBox">
            <div class="scTitle">属性管理</div>
            <div class="scInfo text-green-500 hover:text-green-700"
              @click="router.push({ name: ROUTE_NAME_ENUM.ATTR_ROUTE })">
              {{ isLoading ? list.attrCount : '-' }}
            </div>
          </div>
          <div class="scBox">
            <div class="scTitle">材质管理</div>
            <div class="scInfo text-green-500 hover:text-green-700"
              @click="router.push({ name: ROUTE_NAME_ENUM.MATERIAL_ROUTE })">
              {{ isLoading ? list.materialCount : '-' }}
            </div>
          </div>
          <div class="scBox">
            <div class="scTitle">工艺管理</div>
            <div class="scInfo text-green-500 hover:text-green-700"
              @click="router.push({ name: ROUTE_NAME_ENUM.CRAFT_ROUTE })">
              {{ isLoading ? list.craftCount : '-' }}
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup name="Index" lang="jsx">
import { ProductAPI } from '@api/index'
import {
  CODE_ENUM,
  KEY_TYPE_ENUM,
  ROUTE_NAME_ENUM,
  SETUP_ENUM
} from '@/utils/enum'
import { useRouter } from 'vue-router'

const router = useRouter()
const list = ref()
const isLoading = ref(false)
async function getList() {
  isLoading.value = false
  const res = await ProductAPI.getFoundationCount()
  list.value = res.data
  isLoading.value = true
}
getList()
</script>

<style scoped lang="scss">
.home {
  .col-item {
    margin-bottom: 20px;
  }

  .text-big {
    font-family: Avenir, Helvetica Neue, Arial, Helvetica, sans-serif;
    font-size: 24px;
    font-weight: 900;
  }

  ul {
    padding: 0;
    margin: 0;
  }

  font-family: 'open sans',
  'Helvetica Neue',
  Helvetica,
  Arial,
  sans-serif;
  font-size: 13px;
  color: #676a6c;
  overflow-x: hidden;

  ul {
    list-style-type: none;
  }

  h3 {
    font-size: 22px;
    color: #2c73eb;
  }

  p {
    margin-top: 10px;
  }
}

.scBox {
  display: flex;
  flex-direction: column;
  text-align: center;
  justify-content:center;
}

.scTitle {
  font-size: 14px;
  color: #1f2d3d;
  font-weight: 800;
}

.scInfo {
  width: 100%;
  font-size: 38px;
  margin-top: 10px;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
  /* 强制不换行 */
  cursor: pointer;
}

.text {
  width: 95%;
  text-indent: 2em;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}
</style>
