<template>
  <div class="flex space-x-4">
    <div class="w-6/12">
      <div class="max-h-[450px] overflow-auto">
        <div v-if="oldDefault.length">
          <div class="cursor-pointer flex items-center">
            <el-icon class="mr-1" @click="expand.oldAttr = !expand.oldAttr">
              <CaretBottom v-if="expand.oldAttr" />
              <CaretLeft v-else />
            </el-icon>
            <div>
              <el-checkbox
                :key="Math.random()"
                :indeterminate="checkIsIndeterminate('oldAttr')"
                @change="(val) => handleCheckAllChange(val, 'oldAttr')"
                :checked="
                  props.attr.oldDefaultList.length === oldDefault.length
                "
              >
                全选
              </el-checkbox>
            </div>
          </div>
          <div class="ml-6" v-if="expand.oldAttr">
            <el-checkbox-group
              v-model="props.attr.oldDefaultList"
              class="grid grid-cols-1"
            >
              <el-checkbox
                v-for="val in oldDefault"
                :key="val"
                :label="val"
                class="[&_.el-checkbox\_\_label]:overflow-hidden"
              >
                {{ val.split(':')[0] }}
              </el-checkbox>
            </el-checkbox-group>
          </div>
        </div>
        <div v-else>
          <el-empty
            :image-size="50"
            description=" "
            class="!p-2 ![&_.el-empty\_\_description]:text-sm"
          ></el-empty>
        </div>
      </div>
    </div>
    <div class="w-6/12">
      <div>
        <div class="max-h-[450px] overflow-auto">
          <div v-if="newDefault.length">
            <div class="flex items-center">
              <el-icon class="mr-1" @click="expand.newAttr = !expand.newAttr">
                <CaretBottom v-if="expand.newAttr" />
                <CaretLeft v-else />
              </el-icon>
              <div>
                <el-checkbox
                  :key="Math.random()"
                  :indeterminate="checkIsIndeterminate('newAttr')"
                  @change="handleCheckAllChange('newAttr')"
                  :checked="
                    props.attr.newDefaultList.length === newDefault.length
                  "
                >
                  全选
                </el-checkbox>
              </div>
            </div>
            <div class="ml-6" v-if="expand.newAttr">
              <el-checkbox-group
                v-model="props.attr.newDefaultList"
                class="grid grid-cols-1"
              >
                <el-checkbox
                  v-for="val in newDefault"
                  :key="val"
                  :label="val"
                  class="[&_.el-checkbox\_\_label]:overflow-hidden"
                >
                  {{ val.split(':')[0] }}
                </el-checkbox>
              </el-checkbox-group>
            </div>
          </div>
          <div v-else>
            <el-empty
              :image-size="50"
              description=" "
              class="!p-2 ![&_.el-empty\_\_description]:text-sm"
            ></el-empty>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
const props = defineProps({
  attrType: {
    type: String,
    default: 'craft'
  },
  attr: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close', 'success'])

const expand = reactive({
  newAttr: true,
  oldAttr: true
})

const newDefault = computed(() => {
  return props.attr.newDefault.split(',').filter(Boolean)
})

const oldDefault = computed(() => {
  return props.attr.oldDefault.split(',').filter(Boolean)
})

function handleCheckAllChange(val, attrType) {
  if (attrType === 'oldAttr') {
    props.attr.oldDefaultList = val ? oldDefault.value : []
  } else {
    props.attr.newDefaultList = val ? newDefault.value : []
  }
}

function checkIsIndeterminate(attrType) {
  const currentSelectedAttr =
    attrType === 'oldAttr'
      ? props.attr.oldDefaultList
      : props.attr.newDefaultList

  if (!currentSelectedAttr?.length) return false
  const selectAbleAttr =
    attrType === 'oldAttr' ? oldDefault.value : newDefault.value

  if (!selectAbleAttr.length) return false

  return selectAbleAttr.length !== currentSelectedAttr.length
}
</script>
