<template>
  <el-card style="max-width: 280px">
    <template #header>
      <div class="card-header w-full">
        <span>Menu</span>
      </div>
    </template>
    <div class="w-full">
      <div>
        <div class="mt-1 relative">
          <el-tree
            highlight-current
            :expand-on-click-node="false"
            :data="menuList"
            :props="{
              label: 'fileConfigName',
              children: 'children'
            }"
            :node-key="'fileConfigId'"
            default-expand-all
            @node-click="navigateUp"
          >
            <template #default="{ node, data }">
              <span class="flex justify-between group w-full">
                <span class="grow w-full">
                  <div>
                    <el-icon :icon-class="getIconClass(node)"
                      ><Folder
                    /></el-icon>
                    <span>
                      {{ data['fileConfigName'] }}
                      {{ data['webdavUrl'] }}
                      {{ data['webdavUsername'] }}
                      {{ data['webdavPassword'] }}
                    </span>
                  </div>
                </span>
              </span>
            </template>
          </el-tree>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup>
import { FileAPI } from '@api/index'
import { useRequest } from 'vue-request'
import { inject, ref, onMounted, onUnmounted, onErrorCaptured } from 'vue'
import { useMouse, useElementBounding, useStorage } from '@vueuse/core'
const query = reactive({
  page: 1,
  pageSize: 20,
  category: []
})

const emit = defineEmits(['path'])
const router = useRouter()
const menuList = ref([])
const { run, loading } = useRequest(FileAPI.getErpProduceFileConfig)
async function getFile(pagination) {
  query.page = pagination?.page || query.page
  const res = await run({
    ...query
  })
  const depName = []
  res.data.forEach((item) => {
    const curIndex = depName.findIndex(
      (val) => val.fileConfigName === item.fileConfigName
    )
    if (curIndex <= -1) {
      depName.push({
        key: item.fileConfigId,
        ...item,
        children: [item]
      })
    } else {
      depName[curIndex].children.push(item)
    }
  })
  menuList.value = depName
  emit('path',menuList.value[0])
}

function navigateUp(node){
  console.log(123);
 emit('path',node)
}

function getIconClass(node) {
  if (node.isLeaf) return 'fileText'
  return node.expanded ? 'envelopeOpen' : 'envelope'
}

const closeContextmenu = (el) => {
//  router.push(`#/aa`)

  // const arrTex = [' 增加子分类', ' 删除当前分类', ' 编辑分类']
  // if (!arrTex.includes(el.srcElement.innerText)) {
  //   contextmenu.value?.hide()
  // }
}
onMounted(() => {
  window.addEventListener('click', (el) => closeContextmenu(el), true)
  // window.addEventListener('contextmenu', (el) => closeContextmenu(el), true)
})
onUnmounted(() => {
  window.removeEventListener('click', (el) => closeContextmenu(el), true)
  // window.removeEventListener('contextmenu', (el) => closeContextmenu(el), true)
  console.log('销毁windows监听')
})

getFile()
</script>
<style scoped lang="scss"></style>
