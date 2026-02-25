<template>
  <qy-dialog
    title="新增人员"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="handleClosed"
    width="1500px"
    align-center
    append-to-body
    v-loading="loading"
  >
    <div>
      <div class="flex justify-between my-[20px]">
        <div class="flex">
          <div class="flex items-center mr-4">
            <span class="whitespace-nowrap">用户：</span
            ><el-input
              v-model="userName"
              class="mx-[10px]"
              @keydown.enter="search"
              clearable
              @clear="search"
            />
            <el-button type="primary" @click="search">查找</el-button>
          </div>
          <div class="flex items-center mr-4">
            <span class="whitespace-nowrap">听课次数：</span
            ><el-input
              v-model="attendanceCount"
              class="mx-[10px]"
              @keydown.enter="changeAttendanceCount"
            />
            <el-button type="primary" @click="changeAttendanceCount">确认覆盖</el-button>
          </div>
          <div class="flex items-center mr-4">
            <span class="whitespace-nowrap"> 讲课次数：</span
            ><el-input
              v-model="lectureCount"
              class="mx-[10px]"
              @keydown.enter="changeLectureCount"
            />
            <el-button type="primary" @click="changeLectureCount">确认覆盖</el-button>
          </div>
          <div class="flex items-center">
            <span class="whitespace-nowrap">积分：</span
            ><el-input
              v-model="integral"
              class="mx-[10px]"
              @keydown.enter="changeIntegral"
            />
            <el-button type="primary" @click="changeIntegral">确认覆盖</el-button>
          </div>
        </div>

        <div>
          <el-button type="primary" @click="dialogOpen = true">选择人员</el-button>
          <el-button type="danger" @click="delList" :disabled="selection.length === 0"
            >批量删除</el-button
          >
        </div>
      </div>
      <el-table
        ref="multipleTableRef"
        :data="userList"
        style="width: 100%"
        @selection-change="handleSelectionChange"
        border
        height="400px"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="用户名称" property="userName" />
        <!-- <el-table-column property="name" label="部门" /> -->
        <el-table-column property="address" label="听课次数">
          <template #default="{ row }">
            <div>
              <div v-if="!row.flag">
                <span class="inline-block w-[240px]">{{ row.attendanceCount }}</span
                ><el-icon
                  size="20"
                  @click="
                    () => {
                      row.num1 = row.attendanceCount;
                      row.flag = true;
                    }
                  "
                  class="float-end cursor-pointer"
                >
                  <Edit />
                </el-icon>
              </div>
              <div v-else class="flex items-center">
                <el-input v-model="row.num1" />
                <span
                  class="text-blue-600 mx-2 cursor-pointer whitespace-nowrap"
                  @click="
                    () => {
                      row.attendanceCount = row.num1;
                      row.flag = false;
                    }
                  "
                  >确定</span
                ><span
                  class="text-red-600 cursor-pointer whitespace-nowrap"
                  @click="
                    () => {
                      row.flag = false;
                      row.num1 = row.attendanceCount;
                    }
                  "
                  >取消</span
                >
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column property="address" label="讲课次数">
          <template #default="{ row }">
            <div>
              <div v-if="!row.flag2">
                <span class="inline-block w-[240px]">{{ row.lectureCount }}</span
                ><el-icon
                  size="20"
                  @click="
                    () => {
                      row.num2 = row.lectureCount;
                      row.flag2 = true;
                    }
                  "
                  class="float-end cursor-pointer"
                >
                  <Edit />
                </el-icon>
              </div>
              <div v-else class="flex items-center">
                <el-input v-model="row.num2" class="w-[240px]" />
                <span
                  class="text-blue-600 mx-2 cursor-pointer whitespace-nowrap"
                  @click="
                    () => {
                      row.lectureCount = row.num2;
                      row.flag2 = false;
                    }
                  "
                  >确定</span
                ><span
                  class="text-red-600 cursor-pointer whitespace-nowrap"
                  @click="
                    () => {
                      row.flag2 = false;
                      row.num2 = row.lectureCount;
                    }
                  "
                  >取消</span
                >
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column property="address" label="积分">
          <template #default="{ row }">
            <div>
              <div v-if="!row.flag3">
                <span class="inline-block w-[240px]">{{ row.integral }}</span
                ><el-icon
                  size="20"
                  @click="
                    () => {
                      row.text = row.integral;
                      row.flag3 = true;
                    }
                  "
                  class="float-end cursor-pointer"
                >
                  <Edit />
                </el-icon>
              </div>
              <div v-else class="flex items-center">
                <el-input v-model="row.text" class="w-[240px]" />
                <span
                  class="text-blue-600 mx-2 cursor-pointer whitespace-nowrap"
                  @click="
                    () => {
                      row.integral = row.text;
                      row.flag3 = false;
                    }
                  "
                  >确定</span
                ><span
                  class="text-red-600 cursor-pointer whitespace-nowrap"
                  @click="
                    () => {
                      row.flag3 = false;
                      row.text = row.integral;
                    }
                  "
                  >取消</span
                >
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column property="address" label="备注">
          <template #default="{ row }">
            <div>
              <div v-if="!row.flag4">
                <span class="inline-block w-[240px]">{{ row.remark }}</span
                ><el-icon
                  size="20"
                  @click="
                    () => {
                      row.text2 = row.remark;
                      row.flag4 = true;
                    }
                  "
                  class="float-end cursor-pointer"
                >
                  <Edit />
                </el-icon>
              </div>
              <div v-else class="flex items-center">
                <el-input v-model="row.text2" class="w-[240px]" />
                <span
                  class="text-blue-600 mx-2 cursor-pointer whitespace-nowrap"
                  @click="
                    () => {
                      row.remark = row.text2;
                      row.flag4 = false;
                    }
                  "
                  >确定</span
                ><span
                  class="text-red-600 cursor-pointer whitespace-nowrap"
                  @click="
                    () => {
                      row.flag4 = false;
                      row.text2 = row.remark;
                    }
                  "
                  >取消</span
                >
              </div>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <SelectStaff
      v-if="dialogOpen"
      :open="dialogOpen"
      :defaultCodes="userList.map((i) => i.userId)"
      @close="dialogOpen = false"
      @add="saveUser"
    ></SelectStaff>
  </qy-dialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog";
import { ref, reactive, defineProps, defineEmits } from "vue";
import { ElMessage, ElButton, ElLink } from "element-plus";
import SchoolAPI from "@/api/__generated__/School.ts";

import SelectStaff from "@qiyin/components/SelectStaff";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
});
const emit = defineEmits(["close", "save"]);
const form = reactive({
  userId: 0,
  attendanceCount: 0,
  lectureCount: 0,
  integral: 0,
  remark: "",
});
const userList = ref([]);
const userList2 = ref([]);
const dialogOpen = ref(false);
const formRef = ref(null);
const loading = ref(false);
const integral = ref("");
const userName = ref("");
const attendanceCount = ref("");
const lectureCount = ref("");
const selection = ref([]);
const init = () => {};
const handleClosed = () => {
  emit("close");
};
const submit = async () => {
  if (userList2.value.length === 0) return ElMessage.error("请选择人员");
  loading.value = true;
  try {
    let arr = [];
    userList2.value.map((item) => {
      let obj = {
        userId: item.userId,
        attendanceCount: item.attendanceCount,
        lectureCount: item.lectureCount,
        integral: item.integral,
        remark: item.remark,
      };
      arr.push(obj);
    });
    const res = await SchoolAPI.saveManageUser(arr);
    if (res.code === 200) {
      ElMessage.success("新增成功");
      emit("save");
    }

    loading.value = false;
  } catch (e) {
    console.log(e);
    loading.value = false;
  }
};
const saveUser = (val) => {
  val.map((item) => {
    if (item.lectureJoinType == null) {
      item.attendanceCount = 0;
      item.num1 = 0;
      item.lectureCount = 0;
      item.num2 = 0;
      item.integral = 0;
      item.text2 = "";
      item.remark = "";
      item.text = "";
    }
  });
  userList.value = val;
  userList2.value = val;
  dialogOpen.value = false;
};
const handleSelectionChange = (val) => {
  selection.value = val;
};
const delList = () => {
  selection.value.map((item) => {
    userList.value = userList.value.filter((i) => i.userId !== item.userId);
    userList2.value = userList2.value.filter((i) => i.userId !== item.userId);
  });
};
const changeAttendanceCount = () => {
  userList.value.map((item) => {
    item.attendanceCount = attendanceCount.value;
  });
  userList2.value.map((item) => {
    item.attendanceCount = attendanceCount.value;
  });
};
const changeLectureCount = () => {
  userList.value.map((item) => {
    item.lectureCount = lectureCount.value;
  });
  userList2.value.map((item) => {
    item.lectureCount = lectureCount.value;
  });
};
const changeIntegral = () => {
  userList.value.map((item) => {
    item.integral = integral.value;
  });
  userList2.value.map((item) => {
    item.integral = integral.value;
  });
};
const search = () => {
  let arr = [];
  userList2.value.map((item) => {
    if (item.userName.includes(userName.value)) {
      arr.push(item);
    }
  });

  userList.value = arr;
};
</script>
<style scoped lang="scss">
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
.el-input {
  width: 140px;
}
</style>
