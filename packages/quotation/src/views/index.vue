<template>
  <div class="app-container home">
    <el-row :gutter="20" justify="space-between">
      <el-col :xs="24" :md="24" :xl="24" :sm="24" :lg="24" class="left">
        <el-row :gutter="20">
          <el-col :sm="24" :lg="24">
            <div style="display: block; white-space: nowrap; width: 100%">
              <h3 style="display: inline-block">产品信息</h3>
            </div>
            <el-row class="yuliu" style="padding: 10px; display: flex">
              <div class="scBox">
                <div class="scTitle">材料管理</div>
                <div
                  class="scInfo text-green-500 hover:text-green-700"
                  @click="
                    router.push({ name: 'MaterialParameter' })
                  "
                >
                  {{ isLoading ? list.materialCount : '-' }}
                </div>
              </div>

              <div class="scBox">
                <div class="scTitle">工艺管理</div>
                <div
                  class="scInfo text-green-500 hover:text-green-700"
                  @click="router.push({ name: 'Craft' })"
                >
                  {{ isLoading ? list.craftCount : '-' }}
                </div>
              </div>

              <div class="scBox">
                <div class="scTitle">产品管理</div>
                <div
                  class="scInfo text-green-500 hover:text-green-700"
                  @click="
                    router.push({
                      name: 'ProductParameterList'
                    })
                  "
                >
                  {{ isLoading ? list.productCount : '-' }}
                </div>
              </div>
            </el-row>
          </el-col>
        </el-row>
      </el-col>
    </el-row>
    <el-row :gutter="20" justify="space-between">
      <el-col :xs="24" :md="24" :xl="24" :sm="24" :lg="24" class="left">
        <el-row :gutter="20">
          <el-col :sm="24" :lg="24">
            <div style="display: block; white-space: nowrap; width: 100%">
              <h3 style="display: inline-block">策略信息</h3>
            </div>
            <el-row class="yuliu" style="padding: 10px; display: flex">
              <div class="scBox">
                <div class="scTitle">策略管理</div>
                <div
                  class="scInfo text-yellow-500 hover:text-yellow-700"
                  @click="
                    router.push({
                      name: 'StrategyList'
                    })
                  "
                >
                  {{ isLoading ? list.strategyCount : '-' }}
                </div>
              </div>
              <div class="scBox">
                <div class="scTitle">策略组管理</div>
                <div
                  class="scInfo text-yellow-500 hover:text-yellow-700"
                  @click="
                    router.push({
                      name: 'PolicyGroupList'
                    })
                  "
                >
                  {{ isLoading ? list.strategyOrgCount : '-' }}
                </div>
              </div>
              <div class="scBox">
                <div class="scTitle">策略树管理</div>
                <div
                  class="scInfo text-yellow-500 hover:text-yellow-700"
                  @click="
                    router.push({
                      name: 'StrategyTreeList'
                    })
                  "
                >
                  {{ isLoading ? list.strategyTreeCount : '-' }}
                </div>
              </div>
            </el-row>
          </el-col>
        </el-row>
      </el-col>
    </el-row>
    <el-row :gutter="20" justify="space-between">
      <el-col :xs="24" :md="24" :xl="24" :sm="24" :lg="24" class="left">
        <el-row :gutter="20">
          <el-col :sm="24" :lg="24">
            <div style="display: block; white-space: nowrap; width: 100%">
              <h3 style="display: inline-block">公式信息</h3>
            </div>
            <el-row class="yuliu" style="padding: 10px; display: flex">
              <div class="scBox">
                <div class="scTitle">变量管理</div>
                <div
                  class="scInfo scInfo text-cyan-500 hover:text-cyan-700"
                  @click="
                    router.push({
                      name: 'CommonVariablelist'
                    })
                  "
                >
                  {{ isLoading ? list.variableCount : '-' }}
                </div>
              </div>
              <div class="scBox">
                <div class="scTitle">入参管理</div>
                <div
                  class="scInfo scInfo text-cyan-500 hover:text-cyan-700"
                  @click="
                    router.push({
                      name: 'ActualInputList'
                    })
                  "
                >
                  {{ isLoading ? list.inputParamCount : '-' }}
                </div>
              </div>
              <div class="scBox">
                <div class="scTitle">表单管理</div>
                <div
                  class="scInfo text-cyan-500 hover:text-cyan-700"
                  @click="
                    router.push({ name: 'FormList' })
                  "
                >
                  {{ isLoading ? list.formCount : '-' }}
                </div>
              </div>
              <div class="scBox">
                <div class="scTitle">模型管理</div>
                <div
                  class="scInfo text-cyan-500 hover:text-cyan-700"
                  @click="
                    router.push({
                      name: 'ModelsList'
                    })
                  "
                >
                  {{ isLoading ? list.formModelCount : '-' }}
                </div>
              </div>
              <div class="scBox">
                <div class="scTitle">区间管理</div>
                <div
                  class="scInfo text-cyan-500 hover:text-cyan-700"
                  @click="
                    router.push({
                      name: 'CustomIntervalList'
                    })
                  "
                >
                  {{ isLoading ? list.rangeCount : '-' }}
                </div>
              </div>
              <div class="scBox">
                <div class="scTitle">公式管理</div>
                <div
                  class="scInfo scInfo text-cyan-500 hover:text-cyan-700"
                  @click="
                    router.push({
                      name: 'FormulaList'
                    })
                  "
                >
                  {{ isLoading ? list.formulaCount : '-' }}
                </div>
              </div>
            </el-row>
          </el-col>
        </el-row>
      </el-col>
    </el-row>
  </div>
</template>

<script setup name="Index" lang="jsx">
import { FormulaTogetherAPI } from '@api/index'

import { useRouter } from 'vue-router'

const router = useRouter()
const list = ref()
const isLoading = ref(false)
async function getList() {
  isLoading.value = false
  const res = await FormulaTogetherAPI.getQuoteCount()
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

  font-family: 'open sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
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

  .yuliu,
  .user {
    height: 160px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12), 0 0 6px rgba(0, 0, 0, 0.04);
    position: relative;
    display: flex;
    align-items: center;
    padding: 10px 20px;
    border-radius: 10px;
    margin-bottom: 30px;
  }

  .info {
    height: 90px;
    display: flex;
    flex-direction: column;
    justify-content: space-around;
  }

  .branch {
    padding: 5px 8px;
    background-color: #e8ffea;
    color: #00b42a;
  }

  .cl {
    width: 50%;
    height: 95%;
    border: 1px solid rgba(0, 0, 0, 0.03);
  }

  .p_title {
    font-size: 22px;
    color: #3d3d3d;
  }

  .el-divider--vertical {
    height: 10rem !important;
  }

  .yuliu {
    padding: 10px 40px;
  }

  .t_title {
    font-size: 14px;
    color: #1f2d3d;
  }
}

.scBox {
  display: flex;
  flex-direction: column;
  text-align: center;
  width: 120px;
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
  white-space: nowrap; /* 强制不换行 */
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
